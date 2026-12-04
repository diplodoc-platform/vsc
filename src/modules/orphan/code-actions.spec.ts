import type * as vscode from 'vscode';

import assert from 'assert';
import {mkdirSync, rmSync, writeFileSync} from 'fs';
import {join} from 'path';
import {tmpdir} from 'os';
import {load} from 'js-yaml';
import {afterAll, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest';
import {workspace} from 'vscode';

import {
    ORPHAN_DIAGNOSTIC_MESSAGE,
    OrphanCodeActionProvider,
    buildInsertEdit,
    computeHref,
    findNearestToc,
    findRootToc,
} from './code-actions';
import {HREF_RE} from './constants';

describe('findNearestToc / findRootToc', () => {
    const root = join(tmpdir(), `orphan-codeactions-test-${process.pid}`);

    beforeAll(() => {
        mkdirSync(join(root, 'section', 'sub'), {recursive: true});
        writeFileSync(join(root, '.yfm'), '');
        writeFileSync(join(root, 'toc.yaml'), 'items:\n  - href: page.md\n');
        writeFileSync(join(root, 'page.md'), '');
        writeFileSync(join(root, 'section', 'toc-common.yaml'), 'items:\n  - href: nested.md\n');
        writeFileSync(join(root, 'section', 'nested.md'), '');
        writeFileSync(join(root, 'section', 'sub', 'deep.md'), '');
    });

    afterAll(() => {
        rmSync(root, {recursive: true, force: true});
    });

    it('findNearestToc — returns toc.yaml from same dir', () => {
        expect(findNearestToc(join(root, 'page.md'))).toBe(join(root, 'toc.yaml'));
    });

    it('findNearestToc — returns toc in nested dir', () => {
        expect(findNearestToc(join(root, 'section', 'nested.md'))).toBe(
            join(root, 'section', 'toc-common.yaml'),
        );
    });

    it('findNearestToc — walks up when subdir has no toc', () => {
        expect(findNearestToc(join(root, 'section', 'sub', 'deep.md'))).toBe(
            join(root, 'section', 'toc-common.yaml'),
        );
    });

    it('findNearestToc — returns null for file outside yfm project', () => {
        expect(findNearestToc('/tmp/no-such-project-xyz/file.md')).toBeNull();
    });

    it('findRootToc — returns toc at yfm root', () => {
        expect(findRootToc(join(root, 'page.md'))).toBe(join(root, 'toc.yaml'));
    });

    it('findRootToc — returns root toc even when nested toc exists', () => {
        expect(findRootToc(join(root, 'section', 'nested.md'))).toBe(join(root, 'toc.yaml'));
    });

    it('findRootToc — returns null for file outside yfm project', () => {
        expect(findRootToc('/tmp/no-such-project-xyz/file.md')).toBeNull();
    });
});

describe('computeHref', () => {
    it('returns filename when file is next to toc', () => {
        expect(computeHref('/docs/toc.yaml', '/docs/orphan.md')).toBe('orphan.md');
    });

    it('returns relative path when file is in subdir', () => {
        expect(computeHref('/docs/toc.yaml', '/docs/section/page.md')).toBe('section/page.md');
    });

    it('returns ../ path when file is above toc dir', () => {
        expect(computeHref('/docs/section/toc.yaml', '/docs/orphan.md')).toBe('../orphan.md');
    });
});

function makeUri(path: string) {
    return {fsPath: path} as vscode.Uri;
}

type EditEntry = {edit: {position: vscode.Position; text: string}};

function applyInsert(content: string, edit: vscode.WorkspaceEdit) {
    const [{edit: insertion}] = (edit as unknown as {edits: EditEntry[]}).edits;
    const lines = content.split('\n');
    const {line, character} = insertion.position;
    const offset = lines.slice(0, line).reduce((length, text) => length + text.length + 1, 0);

    return (
        content.slice(0, offset + character) + insertion.text + content.slice(offset + character)
    );
}

function getInsertText(edit: vscode.WorkspaceEdit): string {
    return (edit as unknown as {edits: EditEntry[]}).edits[0].edit.text;
}

function makeInsert(tocUri: vscode.Uri, content: string, orphanPath: string, name?: string) {
    const insertion = buildInsertEdit(tocUri, content, orphanPath, name);

    assert(insertion);

    return insertion;
}

describe('buildInsertEdit', () => {
    it('appends a root entry when the file ends with a newline', () => {
        const content = 'items:\n  - name: A\n    href: a.md\n';
        const tocUri = makeUri('/docs/toc.yaml');
        const {edit, nameLine} = makeInsert(tocUri, content, '/docs/orphan.md');

        expect(nameLine).toBe(3);
        expect(getInsertText(edit)).toBe("  - name: ''\n    href: orphan.md\n");
    });

    it('prepends newline when file does not end with newline', () => {
        const content = 'items:\n  - name: A\n    href: a.md';
        const tocUri = makeUri('/docs/toc.yaml');
        const {edit, nameLine} = makeInsert(tocUri, content, '/docs/orphan.md');

        expect(nameLine).toBe(3);
        expect(getInsertText(edit)).toMatch(/^\n\s+- name: ''/);
    });

    it('preserves the indentation of the items list', () => {
        const content = 'items:\n    - name: A\n      href: a.md\n';
        const tocUri = makeUri('/docs/toc.yaml');
        const {edit} = makeInsert(tocUri, content, '/docs/orphan.md');

        expect(getInsertText(edit)).toContain('    - name:');
    });

    it('appends a root item after the final section and before other root keys', () => {
        const content = [
            'navigation:',
            '  header:',
            '    leftItems:',
            '      - text: Navigation',
            'items:',
            '  - name: Section',
            '    items:',
            '      - name: Nested page',
            '        href: nested.md',
            '        hidden: true',
            '# Landing page',
            'href: index.yaml',
        ].join('\n');
        const tocPath = '/docs/ru/toc.yaml';
        const {edit, nameLine} = makeInsert(
            makeUri(tocPath),
            content,
            '/docs/ru/share/shared-disks.md',
        );
        const updated = applyInsert(content, edit);

        expect(updated).toBe(
            content.replace(
                '# Landing page',
                "  - name: ''\n    href: share/shared-disks.md\n# Landing page",
            ),
        );
        expect(nameLine).toBe(10);
    });

    it.each([
        ['title: Docs\n', "title: Docs\nitems:\n  - name: ''\n    href: orphan.md\n"],
        ['items: # comment\r\n', "items: # comment\r\n  - name: ''\r\n    href: orphan.md\r\n"],
    ])('adds an item to %j', (content, expected) => {
        const tocPath = '/docs/toc.yaml';
        const {edit} = makeInsert(makeUri(tocPath), content, '/docs/orphan.md');

        expect(applyInsert(content, edit)).toBe(expected);
    });

    it('adds a detectable href to an empty flow sequence', () => {
        const content = 'items: [] # empty\n';
        const tocUri = makeUri('/docs/toc.yaml');
        const {edit, nameLine} = makeInsert(tocUri, content, '/docs/orphan.md', 'New page');
        const updated = applyInsert(content, edit);
        const lines = updated.split('\n');

        expect(load(updated)).toEqual({items: [{name: 'New page', href: 'orphan.md'}]});
        expect(updated).toContain('# empty');
        expect(HREF_RE.exec(lines[nameLine + 1])?.[1]).toBe('orphan.md');
        expect(lines[nameLine]).toContain('name:');
    });

    it('preserves the comment of the previous flow item', () => {
        const content = 'items: [{name: Existing, href: page.md} # existing\n  ]\n';
        const {edit} = makeInsert(makeUri('/docs/toc.yaml'), content, '/docs/orphan.md', 'New');
        const updated = applyInsert(content, edit);

        expect(updated).toContain('href: page.md} # existing\n');
        expect(load(updated)).toEqual({
            items: [
                {name: 'Existing', href: 'page.md'},
                {name: 'New', href: 'orphan.md'},
            ],
        });
    });

    it('skips an entry already present in the TOC', () => {
        const content = 'items:\n  - name: Existing\n    href: orphan.md\n';

        expect(
            buildInsertEdit(makeUri('/docs/toc.yaml'), content, '/docs/orphan.md'),
        ).toBeUndefined();
    });
});

function makeDocument(path: string, text = '') {
    return {
        uri: {fsPath: path},
        languageId: 'markdown',
        getText: () => text,
    } as unknown as vscode.TextDocument;
}

function makeContext(hasOrphanDiag: boolean): vscode.CodeActionContext {
    return {
        diagnostics: hasOrphanDiag
            ? ([
                  {
                      source: 'Diplodoc',
                      message: ORPHAN_DIAGNOSTIC_MESSAGE,
                  },
              ] as vscode.Diagnostic[])
            : [],
        triggerKind: 1 as vscode.CodeActionTriggerKind,
        only: undefined,
    };
}

function makeProvider(nearestToc: string | null, rootToc: string | null) {
    return new OrphanCodeActionProvider(
        () => nearestToc,
        () => rootToc,
        () => true,
    );
}

describe('OrphanCodeActionProvider.provideCodeActions', () => {
    let provider: OrphanCodeActionProvider;

    beforeEach(() => {
        provider = makeProvider('/docs/toc.yaml', '/docs/toc.yaml');
        provider.update(new Set(['/docs/page.md']), new Set());
    });

    it('returns empty array when no orphan diagnostic', () => {
        const actions = provider.provideCodeActions(
            makeDocument('/docs/orphan.md'),
            {} as vscode.Range,
            makeContext(false),
        );

        expect(actions).toHaveLength(0);
    });

    it('returns empty array for referenced file', () => {
        const actions = provider.provideCodeActions(
            makeDocument('/docs/page.md'),
            {} as vscode.Range,
            makeContext(true),
        );

        expect(actions).toHaveLength(0);
    });

    it('returns 2 actions when nearest === root toc', () => {
        const actions = provider.provideCodeActions(
            makeDocument('/docs/orphan.md'),
            {} as vscode.Range,
            makeContext(true),
        );

        expect(actions).toHaveLength(2);
        expect(actions[0].title).toBe('Open toc.yaml');
        expect(actions[1].title).toBe('Add to toc.yaml');
    });

    it('returns 4 actions when nearest !== root toc', () => {
        const p = makeProvider('/docs/section/toc-common.yaml', '/docs/toc.yaml');
        p.update(new Set(), new Set());

        const actions = p.provideCodeActions(
            makeDocument('/docs/section/orphan.md'),
            {} as vscode.Range,
            makeContext(true),
        );

        expect(actions).toHaveLength(4);
        expect(actions[0].title).toBe('Open toc-common.yaml');
        expect(actions[1].title).toBe('Add to toc-common.yaml');
        expect(actions[2].title).toBe('Open toc.yaml (root)');
        expect(actions[3].title).toBe('Add to toc.yaml (root)');
    });

    it.each([
        ['# Схаред\n\nТекст', 'Схаред'],
        [
            "---\n# Metadata comment\n---\n```md\n# Example\n```\n# Storage: team's disks #\n",
            "Storage: team's disks",
        ],
        ['## Section\nNo title', ''],
    ])('uses the first Markdown H1 as the TOC name for %j', async (markdown, name) => {
        const toc = 'items:\n  - name: Existing\n    href: page.md\n';

        vi.mocked(workspace.openTextDocument).mockResolvedValueOnce(
            makeDocument('/docs/toc.yaml', toc),
        );
        const actions = provider.provideCodeActions(
            makeDocument('/docs/share/shared-disks.md', markdown),
            {} as vscode.Range,
            makeContext(true),
        );
        const action = await provider.resolveCodeAction(actions[1]);

        assert(action.edit);
        expect(load(applyInsert(toc, action.edit))).toEqual({
            items: [
                {name: 'Existing', href: 'page.md'},
                {name, href: 'share/shared-disks.md'},
            ],
        });
        expect(action.command?.arguments).toEqual(['/docs/toc.yaml', 3]);
    });

    it('open action has openToc command with toc path', () => {
        const actions = provider.provideCodeActions(
            makeDocument('/docs/orphan.md'),
            {} as vscode.Range,
            makeContext(true),
        );

        expect(actions[0].command?.command).toBe('diplodoc.orphan.openToc');
        expect(actions[0].command?.arguments?.[0]).toBe('/docs/toc.yaml');
    });

    it('returns empty when no toc found', () => {
        const p = makeProvider(null, null);
        p.update(new Set(), new Set());

        const actions = p.provideCodeActions(
            makeDocument('/docs/orphan.md'),
            {} as vscode.Range,
            makeContext(true),
        );

        expect(actions).toHaveLength(0);
    });
});
