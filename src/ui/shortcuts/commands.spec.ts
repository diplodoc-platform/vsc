import {beforeEach, describe, expect, it, vi} from 'vitest';

import {insertAtCursor, insertElement} from '../../utils';

import {editorShortcuts} from './commands';

vi.mock('../../utils', () => ({
    insertAtCursor: vi.fn(),
    insertElement: vi.fn(),
}));

function findShortcut(action: string) {
    const result = editorShortcuts.find((s) => s.action === action);

    if (!result) {
        throw new Error(`Shortcut for action "${action}" not found`);
    }

    return result;
}

describe('editorShortcuts', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe.each([
        ['t', 'insertTable', 'table', 'createYfmTable'],
        ['r', 'insertNote', 'note', 'toYfmNote'],
        ['c', 'insertCut', 'cut', 'toYfmCut'],
        ['a', 'insertTab', 'tab', 'toYfmTabs'],
        ['o', 'insertCodeBlock', 'codeBlock', 'toCodeBlock'],
        ['z', 'insertInclude', 'include', 'toYfmInclude'],
        ['q', 'insertQuote', 'quote', 'quote'],
        ['m', 'insertMermaid', 'mermaid', 'createMermaid'],
        ['f', 'insertFrontmatter', 'frontmatter', 'createFrontmatter'],
        ['p', 'insertPageConstructor', 'pageConstructor', 'createYfmPageConstructor'],
        ['h', 'insertHtmlBlock', 'htmlBlock', 'createYfmHtmlBlock'],
        ['g', 'insertComment', 'comment', 'createYfmComment'],
    ])('Alt+%s (%s)', (key, action, element, command) => {
        const shortcut = findShortcut(action);

        it('runs the editor action in wysiwyg mode', () => {
            const run = vi.fn();
            const editor = {
                currentMode: 'wysiwyg',
                focus: vi.fn(),
                actions: {[command]: {run}},
            };

            expect(shortcut).toMatchObject({key, alt: true});
            shortcut.handler(editor as never);

            expect(editor.focus).toHaveBeenCalledOnce();
            expect(run).toHaveBeenCalledOnce();
            expect(insertElement).not.toHaveBeenCalled();
            expect(insertAtCursor).not.toHaveBeenCalled();
        });

        it('inserts the generated snippet in markup mode', () => {
            const editor = {currentMode: 'markup', focus: vi.fn()};
            const snippet = `snippet for ${element}`;
            vi.mocked(insertElement).mockReturnValue(snippet);

            shortcut.handler(editor as never);

            expect(editor.focus).toHaveBeenCalledOnce();
            expect(insertElement).toHaveBeenCalledExactlyOnceWith(element);
            expect(insertAtCursor).toHaveBeenCalledExactlyOnceWith(editor, snippet);
        });
    });

    it('does not insert video in wysiwyg mode', () => {
        const editor = {
            currentMode: 'wysiwyg',
            focus: vi.fn(),
        };

        const shortcut = findShortcut('insertVideo');
        expect(shortcut).toMatchObject({key: 'v', alt: true});
        shortcut.handler(editor as never);

        expect(editor.focus).toHaveBeenCalledOnce();
        expect(insertAtCursor).not.toHaveBeenCalled();
    });

    it('inserts video snippet in markdown mode', () => {
        const editor = {
            currentMode: 'markup',
            focus: vi.fn(),
        };
        vi.mocked(insertElement).mockReturnValue('@[]()');

        findShortcut('insertVideo').handler(editor as never);

        expect(editor.focus).toHaveBeenCalledOnce();
        expect(insertElement).toHaveBeenCalledWith('video');
        expect(insertAtCursor).toHaveBeenCalledWith(editor, '@[]()');
    });
});
