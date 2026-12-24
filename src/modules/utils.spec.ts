import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'fs';
import {join} from 'path';
import {tmpdir} from 'os';
import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from 'vitest';
import * as vscode from 'vscode';

import {
    clearExcludeDirsCache,
    isExcludedFromYamlSearch,
    isFileExcluded,
    isIncluded,
    isYfmFile,
} from './utils';

describe('lazy YAML exclusions', () => {
    function mockExcludes(rules: Record<string, boolean | {when: string}>) {
        vi.spyOn(vscode.workspace, 'getConfiguration').mockImplementation(
            (section) =>
                ({
                    get: () => (section === 'files' ? rules : ['old']),
                }) as unknown as vscode.WorkspaceConfiguration,
        );
    }

    afterEach(() => {
        vi.restoreAllMocks();
        clearExcludeDirsCache();
    });

    it('matches whole directory names and workspace-relative file globs', () => {
        mockExcludes({
            '**/omit.yaml': true,
            'docs/private': true,
            '**/allowed.yaml': false,
            '!docs/private/public.yaml': true,
        });
        const excluded = (path: string) => {
            vi.mocked(vscode.workspace.asRelativePath).mockReturnValue(path);
            return isExcludedFromYamlSearch(vscode.Uri.file(`/old/workspace/${path}`));
        };

        expect(excluded('docs/old/a.yaml')).toBe(true);
        expect(excluded('docs/oldies/a.yaml')).toBe(false);
        expect(excluded('docs/old.yaml')).toBe(false);
        expect(excluded('docs/omit.yaml')).toBe(true);
        expect(excluded('docs/allowed.yaml')).toBe(false);
        expect(excluded('docs/private/sub.yaml')).toBe(true);
        expect(excluded('docs/private/public.yaml')).toBe(false);
    });

    it('matches sibling conditions against YAML search results only', () => {
        const dir = mkdtempSync(join(tmpdir(), 'yaml-exclude-'));
        const uri = vscode.Uri.file(join(dir, 'page.yaml'));
        const rule = {when: '$(basename).md'};
        vi.mocked(vscode.workspace.asRelativePath).mockReturnValue('page.yaml');
        mockExcludes({'**/page.yaml': rule});
        try {
            writeFileSync(join(dir, 'page.md'), '');
            expect(isExcludedFromYamlSearch(uri)).toBe(false);
            rule.when = '$(basename).copy.yaml';
            expect(isExcludedFromYamlSearch(uri)).toBe(false);
            writeFileSync(join(dir, 'page.copy.yaml'), '');
            expect(isExcludedFromYamlSearch(uri)).toBe(true);
        } finally {
            rmSync(dir, {recursive: true, force: true});
        }
    });
});

describe('isYfmFile', () => {
    const testRoot = join(tmpdir(), `yfm-test-${Date.now()}`);
    const nestedDir = join(testRoot, 'sub');

    beforeAll(() => {
        mkdirSync(nestedDir, {recursive: true});
        writeFileSync(join(testRoot, '.yfm'), 'allowHtml: true\n');
    });

    afterAll(() => {
        rmSync(testRoot, {recursive: true, force: true});
    });

    it('returns true for files inside yfm project', () => {
        expect(isYfmFile(join(testRoot, 'index.md'))).toBe(true);
        expect(isYfmFile(join(nestedDir, 'page.md'))).toBe(true);
    });

    it('returns false for files outside any yfm project', () => {
        expect(isYfmFile('/tmp/random/file.md')).toBe(false);
    });
});

describe('isAutoIncluded', () => {
    it('returns true for files in includes directory', () => {
        expect(isIncluded('/docs/includes/fragment.md')).toBe(true);
    });

    it('returns true for files in nested includes directory', () => {
        expect(isIncluded('/docs/guides/includes/snippet.md')).toBe(true);
    });

    it('returns true for files in directory starting with _', () => {
        expect(isIncluded('/docs/_includes/fragment.md')).toBe(true);
        expect(isIncluded('/docs/_assets/image.md')).toBe(true);
        expect(isIncluded('/docs/_hidden/page.md')).toBe(true);
    });

    it('returns false for regular files', () => {
        expect(isIncluded('/docs/guide/intro.md')).toBe(false);
        expect(isIncluded('/docs/index.md')).toBe(false);
    });

    it('does not match filename, only directories', () => {
        expect(isIncluded('/docs/guide/_hidden.md')).toBe(false);
        expect(isIncluded('/docs/includes.md')).toBe(false);
    });
});

describe('isFileExcluded', () => {
    const defaults = [
        '^README(?:\\.[a-z]{2})?\\.md$',
        '^AGENTS(?:\\.[a-z]{2})?\\.md$',
        '^CONTRIBUTING(?:\\.[a-z]{2})?\\.md$',
        '^CHANGELOG(?:\\.[a-z]{2})?\\.md$',
    ];

    it('matches by exact full path', () => {
        expect(isFileExcluded('/docs/README.md', ['/docs/README.md'])).toBe(true);
    });

    it('matches by basename', () => {
        expect(isFileExcluded('/docs/sub/README.md', ['README.md'])).toBe(true);
    });

    it('matches by regex pattern', () => {
        expect(isFileExcluded('/docs/CHANGELOG.md', ['^CHANGELOG(?:\\.[a-z]{2})?\\.md$'])).toBe(
            true,
        );
    });

    it('matches default doc-file patterns including localized variants', () => {
        expect(isFileExcluded('/docs/README.ru.md', defaults)).toBe(true);
        expect(isFileExcluded('/docs/AGENTS.md', defaults)).toBe(true);
        expect(isFileExcluded('/docs/CONTRIBUTING.en.md', defaults)).toBe(true);
    });

    it('does not match regular md files', () => {
        expect(isFileExcluded('/docs/guide.md', defaults)).toBe(false);
    });

    it('returns false on invalid regex without throwing', () => {
        expect(isFileExcluded('/docs/guide.md', ['['])).toBe(false);
    });

    it('returns false for empty exclude list', () => {
        expect(isFileExcluded('/docs/guide.md', [])).toBe(false);
    });
});
