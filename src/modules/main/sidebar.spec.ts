import type {MdEditor} from '../md-editor/editor';
import type {TocEditor} from '../toc-editor/editor';

import {expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {Sidebar} from './sidebar';

const {projectUri, show, sendText} = vi.hoisted(() => ({
    projectUri: {fsPath: ''},
    show: vi.fn(),
    sendText: vi.fn(),
}));

vi.mock('vscode', () => ({
    CancellationTokenSource: class {
        token = {isCancellationRequested: false};
        dispose = vi.fn();

        cancel() {
            this.token.isCancellationRequested = true;
        }
    },
    env: {language: 'en'},
    Uri: {joinPath: vi.fn()},
    window: {createOutputChannel: vi.fn(), createTerminal: vi.fn(() => ({show, sendText}))},
    workspace: {
        workspaceFolders: [{uri: projectUri}],
        findFiles: vi.fn().mockResolvedValue([]),
        getConfiguration: () => ({get: () => []}),
        getWorkspaceFolder: () => ({uri: projectUri}),
        fs: {readFile: vi.fn()},
        createFileSystemWatcher: vi.fn(() => ({onDidCreate: vi.fn(), onDidDelete: vi.fn()})),
        onDidChangeWorkspaceFolders: vi.fn(),
    },
}));

it('pauses while hidden and coalesces requests without discarding a visible scan', async () => {
    projectUri.fsPath = '/workspace';
    const sidebar = new Sidebar(projectUri as vscode.Uri, {} as MdEditor, {} as TocEditor);
    const onDidReceiveMessage = vi.fn();
    const onDidChangeVisibility = vi.fn();
    const postMessage = vi.fn();
    const view = {
        visible: false,
        webview: {asWebviewUri: vi.fn(), onDidReceiveMessage, postMessage},
        onDidChangeVisibility,
        onDidDispose: vi.fn(),
    };

    vi.mocked(vscode.workspace.findFiles).mockImplementation(async (pattern) =>
        pattern === '**/*.yaml' ? [{fsPath: '/workspace/page.yaml'} as vscode.Uri] : [],
    );
    vi.mocked(vscode.workspace.fs.readFile)
        .mockResolvedValueOnce(Buffer.from('blocks: []'))
        .mockResolvedValueOnce(Buffer.from('title: config'));
    sidebar.resolveWebviewView(view as unknown as vscode.WebviewView);
    const [[request]] = onDidReceiveMessage.mock.calls;
    const [[visibility]] = onDidChangeVisibility.mock.calls;

    await request({command: 'requestFiles'});
    expect(vscode.workspace.findFiles).not.toHaveBeenCalled();

    view.visible = true;
    const scan = visibility();
    view.visible = false;
    await visibility();
    await scan;
    expect(vscode.workspace.fs.readFile).not.toHaveBeenCalled();
    expect(postMessage).not.toHaveBeenCalled();

    view.visible = true;
    const resumed = visibility();
    await Promise.all([request({command: 'requestFiles'}), request({command: 'requestFiles'})]);
    await resumed;

    expect(postMessage).toHaveBeenCalledTimes(2);
    expect(postMessage).toHaveBeenNthCalledWith(1, {command: 'setFiles', files: ['page.yaml']});
    expect(postMessage).toHaveBeenNthCalledWith(2, {command: 'setFiles', files: []});
});

vi.mock('child_process', () => ({
    exec: vi.fn((_command: string, callback: (error: null) => void) => callback(null)),
}));

const cases =
    process.platform === 'win32'
        ? [
              {
                  path: 'C:\\workspace\\Docs & QA',
                  shell: {
                      shellPath: expect.stringMatching(/\\System32\\cmd\.exe$/i),
                      shellArgs: '/d /c yfm init',
                      env: {NoDefaultCurrentDirectoryInExePath: '1'},
                  },
              },
              {
                  path: '\\\\server\\share\\Docs & QA',
                  shell: {
                      shellPath: expect.stringMatching(
                          /\\WindowsPowerShell\\v1\.0\\powershell\.exe$/i,
                      ),
                      shellArgs: ['-NoProfile', '-Command', 'yfm init'],
                  },
              },
          ]
        : [
              {
                  path: '/workspace/Docs & QA',
                  shell: {shellPath: '/bin/sh', shellArgs: ['-c', 'exec yfm init']},
              },
          ];

it.each(cases)('initializes $path in its own terminal working directory', async ({path, shell}) => {
    vi.clearAllMocks();
    projectUri.fsPath = path;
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
        ...shell,
    });
    expect(show).toHaveBeenCalledOnce();
    expect(sendText).not.toHaveBeenCalled();
});
