import * as vscode from 'vscode';

import {BaseEditor} from '../shared/base-editor';
import {isBlocksYaml, unwrapPageConstructor, wrapPageConstructor} from '../../utils';
import {getVscConfig} from '../utils';
import * as telemetry from '../telemetry';
import {EVENTS} from '../telemetry/constants';

export class MdEditor extends BaseEditor {
    private _leadingWhitespace = '';
    private _trailingWhitespace = '';
    private _configListener?: vscode.Disposable;

    postAction(action: string) {
        this._panel?.webview.postMessage({command: 'action', action});
    }

    protected _panelId() {
        return 'diplodoc-md-editor';
    }

    protected _panelTitle(fileName?: string) {
        return fileName ? `Diplodoc Markdown Editor: ${fileName}` : 'Diplodoc Markdown Editor';
    }

    protected _buildSubdir() {
        return 'md-editor';
    }

    protected _canSync(editor: vscode.TextEditor) {
        return editor.document.languageId === 'markdown' || isBlocksYaml(editor.document);
    }

    protected _transformForWebview(text: string, document: vscode.TextDocument) {
        const {leading, trailing, body} = this._extractWhitespace(text.replace(/\r\n/g, '\n'));
        this._leadingWhitespace = leading;
        this._trailingWhitespace = trailing;

        return document.languageId === 'yaml' ? wrapPageConstructor(body) : body;
    }

    protected _transformFromWebview(text: string, document: vscode.TextDocument) {
        const content = document.languageId === 'yaml' ? unwrapPageConstructor(text) : text;

        return this._leadingWhitespace + content.replace(/\n+$/, '') + this._trailingWhitespace;
    }

    protected async _onWebviewMessage(message: Record<string, unknown>) {
        if (message.command === 'ready') {
            const mode = getVscConfig<'wysiwyg' | 'markup'>('editorMode', 'wysiwyg');
            this._panel?.webview.postMessage({command: 'setMode', mode});

            telemetry.sendEvent(EVENTS.MD_EDITOR_MODE, {mode});
        } else if (message.command === 'change') {
            await this._applyToDocument(message.text as string);
        } else if (message.command === 'save' && typeof message.text === 'string') {
            const document = await this._applyToDocument(message.text, message.changed !== false);

            if (document) {
                await this._saveDocument(document);
            }
        }
    }

    protected _extraSetContentFields(): Record<string, unknown> {
        if (!this._currentDocUri || !this._panel) {
            return {};
        }

        const dirUri = vscode.Uri.joinPath(this._currentDocUri, '..');

        return {
            ...super._extraSetContentFields(),
            imageDirUri: this._panel.webview.asWebviewUri(dirUri).toString(),
        };
    }

    protected _onPanelCreated() {
        this._configListener = vscode.workspace.onDidChangeConfiguration((e) => {
            if (e.affectsConfiguration('diplodoc.editorMode')) {
                const mode = getVscConfig<'wysiwyg' | 'markup'>('editorMode', 'wysiwyg');
                this._panel?.webview.postMessage({command: 'setMode', mode});
            }
        });
    }

    protected _onPanelDisposed() {
        this._configListener?.dispose();
    }

    private _extractWhitespace(text: string): {leading: string; trailing: string; body: string} {
        const leadingMatch = text.match(/^(\s*\n)/);
        const leading = leadingMatch ? leadingMatch[1] : '';
        const withoutLeading = leading ? text.slice(leading.length) : text;

        const trailingMatch = withoutLeading.match(/(\n\s*)$/);
        const trailing = trailingMatch ? trailingMatch[1] : '';
        const body = trailing ? withoutLeading.slice(0, -trailing.length) : withoutLeading;

        return {leading, trailing, body};
    }

    private async _saveDocument(document: vscode.TextDocument) {
        try {
            if (await document.save()) {
                telemetry.sendEvent(EVENTS.MD_EDITOR_SAVED);
            }
        } catch (error) {
            telemetry.sendException(error instanceof Error ? error : new Error(String(error)), {
                event: EVENTS.MD_EDITOR_SAVE_ERROR,
            });
            throw error;
        }
    }
}
