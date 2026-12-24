import {afterEach, expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {isExcludedFromYamlSearch} from '../utils';

import {activate} from './index';

vi.mock('../utils', () => ({
    getExcludePattern: () => '',
    getVscConfig: () => [],
    isFileExcluded: () => false,
    isInExcludedDir: () => false,
    isExcludedFromYamlSearch: vi.fn(() => false),
    isIncluded: () => false,
    isYfmFile: () => true,
    clearYfmRootCache: vi.fn(),
    clearExcludeDirsCache: vi.fn(),
}));

vi.mock('./code-actions', () => ({
    ORPHAN_DIAGNOSTIC_MESSAGE: 'Unreferenced page',
    OrphanCodeActionProvider: class {
        activate = vi.fn();
        update = vi.fn();
    },
}));

afterEach(() => {
    vi.useRealTimers();
});

it('checks open YAML from memory without scanning YAML on activation or edits', async () => {
    vi.useFakeTimers();
    const changed = new Map<string, (uri: vscode.Uri) => void>();
    const diagnostics = {set: vi.fn(), delete: vi.fn()};
    const uri = {scheme: 'file', fsPath: '/docs/page.yaml'} as vscode.Uri;
    const document = {uri, languageId: 'yaml', getText: vi.fn(() => 'blocks: []')};
    const onEdit = vi.fn();
    const onClose = vi.fn();
    const onConfig = vi.fn();

    vi.mocked(vscode.languages.createDiagnosticCollection).mockReturnValue(
        diagnostics as unknown as vscode.DiagnosticCollection,
    );
    Object.assign(vscode.window, {registerFileDecorationProvider: vi.fn()});
    Object.assign(vscode.workspace, {
        textDocuments: [document],
        getWorkspaceFolder: () => ({}),
        onDidOpenTextDocument: vi.fn(),
        onDidCloseTextDocument: onClose,
        onDidChangeTextDocument: onEdit,
        onDidChangeWorkspaceFolders: vi.fn(),
        onDidChangeConfiguration: onConfig,
        onDidRenameFiles: vi.fn(),
        createFileSystemWatcher: (pattern: string) => ({
            onDidChange: (listener: (file: vscode.Uri) => void) => changed.set(pattern, listener),
            onDidCreate: vi.fn(),
            onDidDelete: vi.fn(),
        }),
    });

    activate({subscriptions: []} as unknown as vscode.ExtensionContext);
    await vi.advanceTimersByTimeAsync(0);
    expect(diagnostics.set).toHaveBeenCalledWith(uri, [
        expect.objectContaining({source: 'Diplodoc'}),
    ]);

    diagnostics.set.mockClear();
    diagnostics.delete.mockClear();
    vi.mocked(isExcludedFromYamlSearch).mockReturnValue(true);
    onConfig.mock.calls[0][0]({affectsConfiguration: (key: string) => key === 'files.exclude'});
    await vi.advanceTimersByTimeAsync(500);
    expect(diagnostics.delete).toHaveBeenCalledWith(uri);
    expect(diagnostics.set).not.toHaveBeenCalled();
    vi.mocked(isExcludedFromYamlSearch).mockReturnValue(false);
    vi.mocked(vscode.workspace.findFiles).mockClear();

    changed.get('**/*.md')?.(vscode.Uri.file('/docs/page.md'));
    await vi.advanceTimersByTimeAsync(500);
    expect(diagnostics.set).toHaveBeenCalledOnce();

    document.getText.mockReturnValue('title: config');
    diagnostics.set.mockClear();
    diagnostics.delete.mockClear();
    const edit = () => onEdit.mock.calls[0][0]({document, contentChanges: [{}]});
    edit();
    edit();
    changed.get('**/*.yaml')?.(uri);
    await vi.advanceTimersByTimeAsync(500);

    expect(diagnostics.delete).toHaveBeenCalledExactlyOnceWith(uri);
    expect(diagnostics.set).not.toHaveBeenCalled();
    document.getText.mockReturnValue('blocks: []');
    edit();
    onClose.mock.calls[0][0](document);
    await vi.advanceTimersByTimeAsync(500);
    expect(diagnostics.set).not.toHaveBeenCalled();
    expect(vi.mocked(vscode.workspace.findFiles).mock.calls.map(([pattern]) => pattern)).toEqual([
        '**/{toc.yaml,toc-*.yaml}',
    ]);
    expect(vscode.workspace.fs.readFile).not.toHaveBeenCalled();
});
