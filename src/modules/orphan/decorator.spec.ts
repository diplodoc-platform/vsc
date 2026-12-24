import {beforeEach, describe, expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {OrphanDecorationProvider} from './decorator';

vi.mock('../utils', () => ({
    isYfmFile: (fsPath: string) => fsPath.startsWith('/docs/'),
    isIncluded: (fsPath: string) => {
        const parts = fsPath.split(/[/\\]/);
        const dirs = parts.slice(0, -1);

        return dirs.some((dir) => dir === 'includes' || dir.startsWith('_'));
    },
    getVscConfig: (_name: string, defaultValue: unknown) => defaultValue,
    isFileExcluded: () => false,
    isExcludedFromYamlSearch: (uri: vscode.Uri) => uri.fsPath.startsWith('/docs/excluded/'),
}));

function uri(path: string) {
    return {fsPath: path, scheme: 'file'} as vscode.Uri;
}

describe('OrphanDecorationProvider', () => {
    beforeEach(() => {
        vi.mocked(vscode.workspace.getWorkspaceFolder).mockReturnValue(
            {} as vscode.WorkspaceFolder,
        );
    });

    it('marks unreferenced .md files in yfm project', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/docs/orphan.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeDefined();
        expect(decoration?.badge).toBe('?');
        expect(decoration?.tooltip).toBe(
            'Not referenced in toc.yaml or included via {% include %}',
        );
    });

    it('returns undefined for referenced .md files', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/docs/page.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('returns undefined for non-.md files', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/docs/toc.yaml'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('returns undefined when inactive (no toc.yaml found)', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set());

        const decoration = await provider.provideFileDecoration(
            uri('/docs/page.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('returns undefined for .md files outside yfm project', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/other/README.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('returns undefined for files in includes directory', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/docs/includes/fragment.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('returns undefined for files in _-prefixed directory', async () => {
        const provider = new OrphanDecorationProvider();

        provider.update(new Set(['/docs/page.md']));

        const decoration = await provider.provideFileDecoration(
            uri('/docs/_includes/snippet.md'),
            {} as vscode.CancellationToken,
        );

        expect(decoration).toBeUndefined();
    });

    it('keeps blocks in named TOCs eligible for orphan checks', async () => {
        const provider = new OrphanDecorationProvider();
        provider.update(new Set(['/docs/page.md']));
        vi.mocked(vscode.workspace.fs.readFile).mockResolvedValueOnce(Buffer.from('blocks: []'));
        const decoration = await provider.provideFileDecoration(
            uri('/docs/toc-extra.yaml'),
            {} as vscode.CancellationToken,
        );

        expect(decoration?.badge).toBe('?');
    });

    it('retries failed reads and invalidates only the changed YAML', async () => {
        const provider = new OrphanDecorationProvider();
        const read = vi.mocked(vscode.workspace.fs.readFile).mockClear();
        read.mockRejectedValueOnce(new Error('Busy')).mockResolvedValueOnce(
            Buffer.from('blocks: []'),
        );
        const page = uri('/docs/orphan.yaml');
        const token = {} as vscode.CancellationToken;

        provider.update(new Set(['/docs/page.md']));
        expect(read).not.toHaveBeenCalled();

        expect(await provider.provideFileDecoration(page, token)).toBeUndefined();
        const change = vi.fn();
        provider.onDidChangeFileDecorations(change);
        provider.invalidate(page);
        expect(change).toHaveBeenCalledExactlyOnceWith(page);
        expect((await provider.provideFileDecoration(page, token))?.badge).toBe('?');
        expect(read).toHaveBeenCalledTimes(2);
    });

    it('skips unrelated YAML before opening any files', async () => {
        const provider = new OrphanDecorationProvider();
        const read = vi.mocked(vscode.workspace.fs.readFile).mockClear();

        provider.update(new Set(['/docs/page.md', '/docs/pc.yaml']));

        for (const path of [
            '/docs/pc.yaml',
            '/docs/toc.yaml',
            '/other/a.yaml',
            '/docs/excluded/a.yaml',
        ]) {
            expect(
                await provider.provideFileDecoration(uri(path), {} as vscode.CancellationToken),
            ).toBeUndefined();
        }

        expect(read).not.toHaveBeenCalled();
    });
});
