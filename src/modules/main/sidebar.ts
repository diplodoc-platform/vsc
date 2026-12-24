import type {MdEditor} from '../md-editor/editor';
import type {TocEditor} from '../toc-editor/editor';

import * as vscode from 'vscode';
import {exec} from 'child_process';
import {win32} from 'path';

import {t} from '../../i18n';
import {getBaseHtml} from '../../ui/html';
import {isBlocksYaml, isToc} from '../../utils';
import {getExcludePattern} from '../utils';
import {collectBlocksYamlFiles} from '../orphan/collector';
import * as telemetry from '../telemetry';
import {EVENTS} from '../telemetry/constants';

export class Sidebar implements vscode.WebviewViewProvider {
    isUpdatingFromWebview = false;
    private readonly _extensionUri: vscode.Uri;
    private readonly _mdEditor: MdEditor;
    private readonly _tocEditor: TocEditor;
    private _view?: vscode.WebviewView;

    constructor(extensionUri: vscode.Uri, mdEditor: MdEditor, tocEditor: TocEditor) {
        this._extensionUri = extensionUri;
        this._mdEditor = mdEditor;
        this._tocEditor = tocEditor;
    }

    resolveWebviewView(webviewView: vscode.WebviewView) {
        this._view = webviewView;

        const buildUri = vscode.Uri.joinPath(this._extensionUri, 'build', 'sidebar');

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [buildUri],
        };

        const scriptUri = webviewView.webview.asWebviewUri(
            vscode.Uri.joinPath(buildUri, 'index.js'),
        );
        const styleUri = webviewView.webview.asWebviewUri(
            vscode.Uri.joinPath(buildUri, 'index.css'),
        );

        webviewView.webview.html = getBaseHtml(
            'sidebar',
            scriptUri,
            styleUri,
            webviewView.webview.cspSource,
            vscode.env.language,
        );

        let scan: vscode.CancellationTokenSource | undefined;
        let dirty = false;

        const refreshFiles = async () => {
            if (scan || this._view !== webviewView || !webviewView.visible) {
                dirty = true;
                return;
            }

            do {
                dirty = false;
                scan = new vscode.CancellationTokenSource();

                try {
                    const files = await this._getMarkdownFiles(scan.token);
                    if (!scan.token.isCancellationRequested) {
                        webviewView.webview.postMessage({command: 'setFiles', files});
                    }
                } finally {
                    scan.dispose();
                    scan = undefined;
                }
            } while (dirty && this._view === webviewView && webviewView.visible);
        };

        webviewView.webview.onDidReceiveMessage(async (message) => {
            if (message.command === 'change') {
                await this._applyToDocument(message.text);
            }

            if (message.command === 'requestFiles') {
                await refreshFiles();
            }

            if (message.command === 'openFile') {
                await this._openFile(message.file);
            }

            if (message.command === 'initProject') {
                await this._handleInitProject();
            }

            if (message.command === 'openSettings') {
                telemetry.sendEvent(EVENTS.SETTINGS_OPENED);
                await vscode.commands.executeCommand('workbench.action.openSettings', 'Diplodoc');
            }
        });

        webviewView.onDidChangeVisibility(async () => {
            if (webviewView.visible) {
                this._syncActiveEditor();
                if (dirty) {
                    await refreshFiles();
                }
            } else if (scan) {
                dirty = true;
                scan.cancel();
            }
        });

        this._syncActiveEditor();

        const mdWatcher = vscode.workspace.createFileSystemWatcher('**/*.md');
        const yamlWatcher = vscode.workspace.createFileSystemWatcher('**/*.yaml');

        let timer: ReturnType<typeof setTimeout> | undefined;
        const scheduleRefresh = () => {
            timer ??= setTimeout(() => {
                timer = undefined;
                refreshFiles();
            }, 500);
        };

        mdWatcher.onDidCreate(scheduleRefresh);
        mdWatcher.onDidDelete(scheduleRefresh);
        yamlWatcher.onDidCreate(scheduleRefresh);
        yamlWatcher.onDidDelete(scheduleRefresh);

        const foldersListener = vscode.workspace.onDidChangeWorkspaceFolders(scheduleRefresh);

        webviewView.onDidDispose(() => {
            clearTimeout(timer);
            scan?.cancel();
            this._view = undefined;
            mdWatcher.dispose();
            yamlWatcher.dispose();
            foldersListener.dispose();
        });
    }

    syncFromEditor(editor: vscode.TextEditor) {
        if (!this._view?.visible) {
            return;
        }

        const text = editor.document.getText();
        const fileName = editor.document.fileName.split('/').pop() ?? '';
        this._view.webview.postMessage({command: 'setContent', text, fileName});
    }

    private async _getMarkdownFiles(token: vscode.CancellationToken): Promise<string[]> {
        const exclude = getExcludePattern();
        const [mdUris, tocUris, blockYamlUris] = await Promise.all([
            vscode.workspace.findFiles('**/*.md', exclude, undefined, token),
            vscode.workspace.findFiles('**/{toc.yaml,toc-*.yaml}', exclude, undefined, token),
            collectBlocksYamlFiles(token),
        ]);

        return [...mdUris, ...tocUris, ...blockYamlUris]
            .map((uri) => {
                const workspaceFolder = vscode.workspace.getWorkspaceFolder(uri);

                if (workspaceFolder) {
                    return uri.fsPath.replace(workspaceFolder.uri.fsPath + '/', '');
                }
                return uri.fsPath;
            })
            .sort();
    }

    private async _handleInitProject() {
        const workspaceFolders = vscode.workspace.workspaceFolders;

        if (!workspaceFolders) {
            vscode.window.showErrorMessage(t('sidebar.no_folder_found'));

            return;
        }

        exec('yfm --version', async (error) => {
            telemetry.sendEvent(EVENTS.PROJECT_INIT, {yfmInstalled: error ? 'false' : 'true'});

            if (error) {
                const result = await vscode.window.showErrorMessage(
                    t('sidebar.install_yfm'),
                    t('yes'),
                    t('no'),
                );

                if (result === t('yes')) {
                    const terminal = vscode.window.createTerminal('Install YFM');

                    terminal.show();
                    terminal.sendText('npm install -g @diplodoc/cli');
                }

                return;
            } else {
                this._runYfmInit(workspaceFolders[0].uri);
            }
        });
    }

    private _runYfmInit(projectUri: vscode.Uri) {
        const shell =
            process.platform === 'win32'
                ? this._getWindowsInitShell(projectUri.fsPath)
                : {shellPath: '/bin/sh', shellArgs: ['-c', 'exec yfm init']};
        const terminal = vscode.window.createTerminal({
            ...shell,
            name: 'YFM Init',
            cwd: projectUri,
        });

        terminal.show();
    }

    private _getWindowsInitShell(projectPath: string): vscode.TerminalOptions {
        const systemDir = win32.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32');

        if (projectPath.startsWith('\\\\')) {
            return {
                shellPath: win32.join(systemDir, 'WindowsPowerShell', 'v1.0', 'powershell.exe'),
                shellArgs: ['-NoProfile', '-Command', 'yfm init'],
            };
        }

        return {
            shellPath: win32.join(systemDir, 'cmd.exe'),
            shellArgs: '/d /c yfm init',
            env: {NoDefaultCurrentDirectoryInExePath: '1'},
        };
    }

    private async _openFile(relativePath: string) {
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];

        if (!workspaceFolder) {
            return;
        }

        const fileUri = vscode.Uri.joinPath(workspaceFolder.uri, relativePath);

        if (relativePath.endsWith('.md')) {
            telemetry.sendEvent(EVENTS.MD_EDITOR_OPENED, {source: 'sidebar', fileType: 'md'});
            await this._mdEditor.showFile(fileUri, vscode.ViewColumn.Active);
        } else if (isToc(relativePath)) {
            telemetry.sendEvent(EVENTS.TOC_EDITOR_OPENED, {source: 'sidebar'});
            await this._tocEditor.showFile(fileUri, vscode.ViewColumn.Active);
        } else if (relativePath.endsWith('.yaml')) {
            const doc = await vscode.workspace.openTextDocument(fileUri);

            if (isBlocksYaml(doc)) {
                telemetry.sendEvent(EVENTS.MD_EDITOR_OPENED, {
                    source: 'sidebar',
                    fileType: 'blocks-yaml',
                });
                await this._mdEditor.showFile(fileUri, vscode.ViewColumn.Active);
            }
        }
    }

    private _syncActiveEditor() {
        const editor = vscode.window.activeTextEditor;

        if (editor && editor.document.languageId === 'markdown') {
            this.syncFromEditor(editor);
        }
    }

    private async _applyToDocument(text: string) {
        const editor = vscode.window.activeTextEditor;

        if (!editor || editor.document.languageId !== 'markdown') {
            return;
        }

        this.isUpdatingFromWebview = true;

        try {
            const edit = new vscode.WorkspaceEdit();
            const fullRange = new vscode.Range(
                editor.document.positionAt(0),
                editor.document.positionAt(editor.document.getText().length),
            );

            edit.replace(editor.document.uri, fullRange, text);

            await vscode.workspace.applyEdit(edit);
        } finally {
            this.isUpdatingFromWebview = false;
        }
    }
}
