import {beforeEach, describe, expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {MdEditor} from './editor';

vi.mock('../telemetry', () => ({
    sendEvent: vi.fn(),
    sendException: vi.fn(),
}));

vi.mock('../utils', () => ({
    getVscConfig: (_name: string, def: unknown) => def,
}));

vi.mock('vscode', () => ({
    env: {language: 'en'},
    Range: class {
        start: unknown;
        end: unknown;
        constructor(start: unknown, end: unknown) {
            this.start = start;
            this.end = end;
        }
    },
    Uri: {
        file: (s: string) => ({toString: () => s, fsPath: s}),
        joinPath: (...parts: Array<{toString: () => string} | string>) => {
            const str = parts.map((p) => (typeof p === 'string' ? p : p.toString())).join('/');
            return {toString: () => str, fsPath: str};
        },
    },
    workspace: {
        openTextDocument: vi.fn(),
        applyEdit: vi.fn().mockResolvedValue(true),
    },
    WorkspaceEdit: class {
        replace = vi.fn();
    },
}));

interface WebviewLike {
    postMessage?(msg: unknown): void;
    asWebviewUri?(uri: {toString(): string}): {toString(): string};
}

interface EditorInternals {
    _currentDocUri: vscode.Uri | undefined;
    _panel: {webview: WebviewLike} | undefined;
    _setupWebview(webview: vscode.Webview): void;
    _extraSetContentFields(): Record<string, unknown>;
    _onWebviewMessage(message: Record<string, unknown>): Promise<void>;
    _transformForWebview(text: string, document: vscode.TextDocument): string;
    _transformFromWebview(text: string, document: vscode.TextDocument): string;
}

function makeEditor() {
    return new MdEditor(vscode.Uri.file('/ext') as unknown as vscode.Uri);
}

function access(editor: MdEditor): EditorInternals {
    return editor as unknown as EditorInternals;
}

describe('MdEditor._extraSetContentFields', () => {
    it('returns {} when _currentDocUri is not set', () => {
        const editor = makeEditor();

        expect(access(editor)._extraSetContentFields()).toEqual({});
    });

    it('returns {} when _panel is not set', () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/doc.md');

        expect(access(editor)._extraSetContentFields()).toEqual({});
    });

    it('returns imageDirUri when both _currentDocUri and _panel are set', () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/work/doc.md');
        access(editor)._panel = {
            webview: {
                asWebviewUri: (uri: {toString: () => string}) => ({
                    toString: () => `vscode-webview://${uri.toString()}`,
                }),
            },
        };

        const fields = access(editor)._extraSetContentFields();

        expect(fields).toHaveProperty('imageDirUri');
        expect(typeof fields.imageDirUri).toBe('string');
    });
});

describe('MdEditor webview transforms', () => {
    const document = {} as vscode.TextDocument;

    it('keeps the editor wrapper out of YAML after commenting out the blocks key', () => {
        const editor = access(makeEditor());
        const yaml = {languageId: 'yaml'} as vscode.TextDocument;
        const markup = editor._transformForWebview('blocks: []\n', yaml);
        const changed = markup.replace('blocks:', '# blocks:');

        expect(editor._transformFromWebview(changed, yaml)).toBe('# blocks: []\n');
    });

    it('round-trips liquid variables through the webview transforms', () => {
        const editor = makeEditor();
        const src = '# Presets\n\nПресет {{ aaa.b }} {{aaa.c.d}} {{dddd}}\n';

        const forWebview = access(editor)._transformForWebview(src, document);
        const back = access(editor)._transformFromWebview(forWebview, document);

        expect(back).toBe(src);
    });

    it('passes liquid variables to the webview without escaping', () => {
        const editor = makeEditor();
        const src = '{% list tabs group=os %}\n\n- {{ presets_text }}\n\n{% endlist %}';

        const forWebview = access(editor)._transformForWebview(src, document);

        expect(forWebview).toContain('- {{ presets_text }}');
        expect(forWebview).not.toContain('\\{\\{');
    });

    it('does not strip literal escaped braces coming from the editor', () => {
        const editor = makeEditor();
        const fromEditor =
            '{% list tabs group=os %}\n\n- \\{\\{ presets_text \\}\\}\n\n{% endlist %}';

        const back = access(editor)._transformFromWebview(fromEditor, document);

        expect(back).toContain('- \\{\\{ presets_text \\}\\}');
    });
});

describe('MdEditor._onWebviewMessage', () => {
    let save: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        vi.clearAllMocks();
        save = vi.fn().mockResolvedValue(true);
        const document = {
            getText: () => 'original content\n',
            positionAt: (offset: number) => ({line: 0, character: offset}),
            save,
        };
        vi.mocked(vscode.workspace.openTextDocument).mockResolvedValue(
            document as unknown as vscode.TextDocument,
        );
    });

    it('writes to the document on a change message', async () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/doc.md') as unknown as vscode.Uri;

        await access(editor)._onWebviewMessage({command: 'change', text: 'normalized'});

        expect(vscode.workspace.applyEdit).toHaveBeenCalledTimes(1);
    });

    it('finishes a save received while switching documents before changing the URI', async () => {
        const editor = makeEditor();
        const current = vscode.Uri.file('/one.md');
        const other = vscode.Uri.file('/two.md');
        const onDidReceiveMessage = vi.fn();
        const webview = {
            onDidReceiveMessage,
            postMessage: vi.fn(),
            asWebviewUri: (uri: vscode.Uri) => uri,
        };

        access(editor)._currentDocUri = current;
        access(editor)._panel = {webview};
        access(editor)._setupWebview(webview as unknown as vscode.Webview);

        const receive = onDidReceiveMessage.mock.calls[0][0];

        receive({command: 'change', text: 'latest', uri: current.toString()});

        const switching = editor.syncFromEditor({
            document: {uri: other, fileName: 'two.md', getText: () => 'other'},
        } as vscode.TextEditor);

        receive({command: 'save', text: 'latest', uri: current.toString()});
        await switching;

        expect(vscode.workspace.openTextDocument).toHaveBeenLastCalledWith(current);
        expect(save).toHaveBeenCalledTimes(1);
        expect(webview.postMessage).toHaveBeenLastCalledWith(
            expect.objectContaining({uri: other.toString(), text: 'other'}),
        );
    });

    it('does not overwrite an external edit on a repeated save without input', async () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/doc.md');

        await access(editor)._onWebviewMessage({command: 'save', changed: false, text: 'stale'});

        expect(vscode.workspace.applyEdit).not.toHaveBeenCalled();
        expect(save).not.toHaveBeenCalled();
    });

    it('retries a rejected edit without saving the previous buffer', async () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/doc.md');
        vi.mocked(vscode.workspace.applyEdit).mockResolvedValueOnce(false);

        await access(editor)._onWebviewMessage({command: 'save', text: ''});

        expect(vscode.workspace.applyEdit).toHaveBeenCalledTimes(1);
        expect(save).not.toHaveBeenCalled();

        await access(editor)._onWebviewMessage({command: 'save', changed: false, text: ''});

        expect(vscode.workspace.applyEdit).toHaveBeenCalledTimes(2);
        expect(save).toHaveBeenCalledTimes(1);
    });

    it('writes to the document and saves on a save message', async () => {
        const editor = makeEditor();
        access(editor)._currentDocUri = vscode.Uri.file('/doc.md') as unknown as vscode.Uri;

        await access(editor)._onWebviewMessage({command: 'save', text: 'normalized'});

        expect(vscode.workspace.applyEdit).toHaveBeenCalledTimes(1);
        expect(save).toHaveBeenCalledTimes(1);
    });
});
