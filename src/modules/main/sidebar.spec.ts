import type {MdEditor} from '../md-editor/editor';
import type {TocEditor} from '../toc-editor/editor';

import {expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {Sidebar} from './sidebar';

const {projectUri, show, sendText} = vi.hoisted(() => ({
    projectUri: {fsPath: '/workspace/Docs & QA'},
    show: vi.fn(),
    sendText: vi.fn(),
}));

vi.mock('vscode', () => ({
    env: {language: 'en'},
    Uri: {joinPath: vi.fn()},
    window: {createOutputChannel: vi.fn(), createTerminal: vi.fn(() => ({show, sendText}))},
    workspace: {
        workspaceFolders: [{uri: projectUri}],
        createFileSystemWatcher: vi.fn(() => ({onDidCreate: vi.fn(), onDidDelete: vi.fn()})),
        onDidChangeWorkspaceFolders: vi.fn(),
    },
}));

vi.mock('child_process', () => ({
    exec: vi.fn((_command: string, callback: (error: null) => void) => callback(null)),
}));

it('initializes the project in its own terminal working directory', async () => {
    const sidebar = new Sidebar(projectUri as vscode.Uri, {} as MdEditor, {} as TocEditor);
    const onDidReceiveMessage =
        vi.fn<(listener: (message: {command: string}) => Promise<void>) => void>();
    const view = {
        webview: {asWebviewUri: vi.fn(), onDidReceiveMessage},
        onDidChangeVisibility: vi.fn(),
        onDidDispose: vi.fn(),
    };

    sidebar.resolveWebviewView(view as unknown as vscode.WebviewView);
    const [[receiveMessage]] = onDidReceiveMessage.mock.calls;
    await receiveMessage({command: 'initProject'});

    expect(vscode.window.createTerminal).toHaveBeenCalledExactlyOnceWith({
        name: 'YFM Init',
        cwd: projectUri,
    });
    expect(show).toHaveBeenCalledOnce();
    expect(sendText).toHaveBeenCalledExactlyOnceWith('yfm init');
});
