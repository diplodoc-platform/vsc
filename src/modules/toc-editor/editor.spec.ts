import {setImmediate} from 'node:timers/promises';
import {expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {TocEditor} from './editor';

const {webview, workspace} = vi.hoisted(() => ({
    webview: {asWebviewUri: vi.fn(), onDidReceiveMessage: vi.fn(), postMessage: vi.fn()},
    workspace: {openTextDocument: vi.fn(), applyEdit: vi.fn()},
}));

vi.mock('../telemetry', () => ({sendEvent: vi.fn(), sendException: vi.fn()}));
vi.mock('../utils', () => ({logger: vi.fn()}));
vi.mock('vscode', () => ({
    env: {language: 'en'},
    ViewColumn: {One: 1, Beside: 2},
    Uri: {file: (fsPath: string) => ({fsPath, toString: () => fsPath}), joinPath: vi.fn()},
    Range: class {},
    WorkspaceEdit: class {
        replace(uri: vscode.Uri, _range: unknown, text: string) {
            Object.assign(this, {uri, text});
        }
    },
    workspace,
    window: {
        visibleTextEditors: [],
        createWebviewPanel: () => ({webview, reveal: vi.fn(), onDidDispose: vi.fn()}),
    },
}));

async function setup() {
    vi.clearAllMocks();
    const [first, second] = ['toc.yaml', 'toc-other.yaml'].map((fileName) => ({
        fileName,
        uri: vscode.Uri.file(fileName),
        getText: vi.fn(() => 'title: ' + fileName),
        positionAt: vi.fn(),
        save: vi.fn().mockResolvedValue(true),
    }));
    const find = (uri: vscode.Uri) => (uri === first.uri ? first : second);
    workspace.openTextDocument.mockImplementation(find);
    workspace.applyEdit.mockImplementation(({uri, text}) => {
        find(uri).getText.mockReturnValue(text);
        return true;
    });

    const editor = new TocEditor(vscode.Uri.file('/ext'));
    await editor.showFile(first.uri);
    const [[receive]] = webview.onDidReceiveMessage.mock.calls;
    const gate = Promise.withResolvers<boolean>();

    return {editor, first, second, receive, uri: first.fileName, gate};
}

it('resends the last opened TOC when the webview becomes ready', async () => {
    const {editor, second, receive} = await setup();
    await editor.showFile(second.uri);
    webview.postMessage.mockClear();

    receive({command: 'ready'});
    await setImmediate();

    const latest = webview.postMessage.mock.lastCall?.[0];
    expect(latest).toMatchObject({uri: second.fileName, text: second.getText()});
});

it('saves the latest YAML before switching and ignores late saves from the first TOC', async () => {
    const {editor, first, second, receive, uri, gate} = await setup();
    const text = 'items:\n  - href: index.md\n';
    workspace.openTextDocument.mockReturnValueOnce(gate.promise.then(() => first));

    receive({command: 'change', uri, text: 'items: []'});
    await setImmediate();
    const switching = editor.syncFromEditor({document: second} as unknown as vscode.TextEditor);
    receive({command: 'change', uri, text});
    receive({command: 'save', uri, text, changed: false});
    await setImmediate();
    expect(first.save).not.toHaveBeenCalled();
    expect(webview.postMessage.mock.lastCall?.[0].fileName).toBe(first.fileName);

    gate.resolve(true);
    await switching;
    expect(first.getText()).toBe(text);
    expect(first.save).toHaveBeenCalledOnce();

    receive({command: 'save', uri, text, changed: true});
    await setImmediate();
    expect(second.getText()).toBe('title: toc-other.yaml');
    expect(second.save).not.toHaveBeenCalled();
    expect(webview.postMessage.mock.lastCall?.[0].uri).toBe(second.fileName);
});

it('keeps an external edit when another save without input is queued', async () => {
    const {editor, first, receive, uri, gate} = await setup();
    const save = {command: 'save', uri, text: first.getText(), changed: false};
    first.save.mockReturnValueOnce(gate.promise);

    receive(save);
    await setImmediate();
    first.getText.mockReturnValue('title: External');
    editor.syncIfOpen(first as unknown as vscode.TextDocument);
    receive(save);
    gate.resolve(true);
    await setImmediate();

    expect(workspace.applyEdit).not.toHaveBeenCalled();
    expect(first.save).toHaveBeenCalledOnce();
    expect(webview.postMessage.mock.lastCall?.[0].text).toBe('title: External');
});
