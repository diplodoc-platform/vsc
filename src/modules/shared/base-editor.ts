import * as vscode from 'vscode';

import {getBaseHtml} from '../../ui/html';
import {logger} from '../utils';
import * as telemetry from '../telemetry';
import {EVENTS} from '../telemetry/constants';

export abstract class BaseEditor {
    protected readonly _extensionUri: vscode.Uri;
    protected _panel?: vscode.WebviewPanel;
    protected _currentDocUri?: vscode.Uri;
    private isUpdatingFromWebview = false;
    private _pending = Promise.resolve();
    private _retry?: {document: vscode.TextDocument; version: number; text: string};
    private _panelDisposables: vscode.Disposable[] = [];

    constructor(extensionUri: vscode.Uri) {
        this._extensionUri = extensionUri;
    }

    protected abstract _panelId(): string;

    protected abstract _panelTitle(fileName?: string): string;

    protected abstract _buildSubdir(): string;

    protected abstract _canSync(editor: vscode.TextEditor): boolean;

    protected abstract _onWebviewMessage(message: Record<string, unknown>): Promise<void>;

    protected abstract _transformForWebview(text: string, document: vscode.TextDocument): string;

    protected abstract _transformFromWebview(text: string, document: vscode.TextDocument): string;

    show() {
        if (this._panel) {
            this._panel.reveal(vscode.ViewColumn.Beside);
            this._syncActiveEditor();
            return;
        }

        this._createPanel();
        this._syncActiveEditor();
    }

    async showFile(uri: vscode.Uri, column: vscode.ViewColumn = vscode.ViewColumn.One) {
        const document = await vscode.workspace.openTextDocument(uri);

        if (this._panel) {
            this._panel.reveal(column);
        } else {
            this._createPanel(column);
        }

        if (column === vscode.ViewColumn.Beside) {
            await vscode.window.showTextDocument(document, {
                preview: true,
                preserveFocus: true,
                viewColumn: vscode.ViewColumn.One,
            });
        }

        await this._syncDocument(document);
    }

    syncFromEditor(editor: vscode.TextEditor) {
        return this._syncDocument(editor.document);
    }

    syncIfOpen(document: vscode.TextDocument) {
        if (
            this.isUpdatingFromWebview ||
            this._currentDocUri?.toString() !== document.uri.toString()
        ) {
            return;
        }

        this._syncDocument(document, true).catch((error) => logger(String(error)));
    }

    protected async _syncDocument(document: vscode.TextDocument, onlyIfOpen = false) {
        let pending;

        do {
            pending = this._pending;
            await pending;
        } while (pending !== this._pending);

        if (
            !this._panel ||
            (onlyIfOpen && this._currentDocUri?.toString() !== document.uri.toString())
        ) {
            return;
        }

        this._retry = undefined;
        this._currentDocUri = document.uri;
        const text = document.getText();
        const fileName = document.fileName.split('/').pop() ?? '';

        this._panel.title = this._panelTitle(fileName);

        const content = this._transformForWebview(text, document);

        this._panel.webview.postMessage({
            command: 'setContent',
            text: content,
            fileName,
            ...this._extraSetContentFields(),
        });
    }

    protected _extraSetContentFields(): Record<string, unknown> {
        return {uri: this._currentDocUri?.toString()};
    }

    protected _onPanelCreated() {}

    protected _onPanelDisposed() {}

    protected _createPanel(column: vscode.ViewColumn = vscode.ViewColumn.Beside) {
        this._panel = vscode.window.createWebviewPanel(
            this._panelId(),
            this._panelTitle(),
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.joinPath(this._extensionUri, 'build', this._buildSubdir()),
                    ...(vscode.workspace.workspaceFolders?.map((f) => f.uri) ?? []),
                ],
            },
        );

        const icon = vscode.Uri.joinPath(this._extensionUri, 'assets', 'diplodoc-logo-colored.svg');
        this._panel.iconPath = {light: icon, dark: icon};

        this._setupWebview(this._panel.webview);
        this._onPanelCreated();

        this._panel.onDidDispose(() => {
            this._onPanelDisposed();
            this._panelDisposables.forEach((d) => d.dispose());
            this._panelDisposables = [];
            this._panel = undefined;
        });
    }

    protected _setupWebview(webview: vscode.Webview) {
        const buildUri = vscode.Uri.joinPath(this._extensionUri, 'build', this._buildSubdir());

        const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(buildUri, 'index.js'));
        const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(buildUri, 'index.css'));

        webview.html = getBaseHtml(
            this._buildSubdir(),
            scriptUri,
            styleUri,
            webview.cspSource,
            vscode.env.language,
        );

        let pendingChange: Record<string, unknown> | undefined;

        this._panelDisposables.push(
            webview.onDidReceiveMessage((message: Record<string, unknown>) => {
                if (message.command === 'change' || message.command === 'save') {
                    if (message.uri !== this._currentDocUri?.toString()) {
                        return;
                    }

                    if (message.command === 'change' && pendingChange) {
                        pendingChange.text = message.text;

                        return;
                    }

                    pendingChange = message.command === 'change' ? message : undefined;
                }

                this._pending = this._pending
                    .then(async () => {
                        if (message === pendingChange) {
                            pendingChange = undefined;
                        }

                        await this._onWebviewMessage(message);

                        if (message.command === 'ready' && this._currentDocUri) {
                            const document = await vscode.workspace.openTextDocument(
                                this._currentDocUri,
                            );

                            this.syncIfOpen(document);
                        }
                    })
                    .catch((error) => logger(String(error)));
            }),
        );
    }

    protected async _applyToDocument(text: string, changed = true) {
        const uri = this._currentDocUri;

        if (!uri) {
            return;
        }

        const document = await vscode.workspace.openTextDocument(uri);

        if (this._currentDocUri !== uri) {
            return;
        }

        const content = this._transformFromWebview(text, document);
        const original = document.getText();
        const retry = this._retry;
        this._retry = undefined;

        if (
            content === original ||
            content.replace(/\r\n/g, '\n') === original.replace(/\r\n/g, '\n')
        ) {
            return document;
        }

        if (
            !changed &&
            (retry?.document !== document ||
                retry.version !== document.version ||
                retry.text !== text)
        ) {
            return;
        }

        this._retry = {document, version: document.version, text};
        this.isUpdatingFromWebview = true;

        try {
            const edit = new vscode.WorkspaceEdit();
            const fullRange = new vscode.Range(
                document.positionAt(0),
                document.positionAt(original.length),
            );

            edit.replace(uri, fullRange, content);

            const applied = await vscode.workspace.applyEdit(edit);

            if (applied) {
                this._retry = undefined;

                return document;
            }

            return;
        } catch (error) {
            telemetry.sendException(error instanceof Error ? error : new Error(String(error)), {
                event: EVENTS.EDITOR_APPLY_ERROR,
                panel: this._panelId(),
            });
            throw error;
        } finally {
            this.isUpdatingFromWebview = false;
        }
    }

    protected _syncActiveEditor() {
        const editor = vscode.window.activeTextEditor;

        if (editor && this._canSync(editor)) {
            this.syncFromEditor(editor).catch((error) => logger(String(error)));
        }
    }
}
