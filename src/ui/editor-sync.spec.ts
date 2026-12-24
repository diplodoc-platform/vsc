import {describe, expect, it, vi} from 'vitest';

import {createEditorSync} from './editor-sync';

async function open(markup: string) {
    const uri = 'file:///doc.md';
    const postMessage = vi.fn();
    const editor = {
        getValue: vi.fn(() => markup),
        replace: vi.fn(),
        on: vi.fn(),
        off: vi.fn(),
    };
    const sync = createEditorSync(editor, {uri, markup}, {postMessage});
    const close = sync.subscribe();
    const change = editor.on.mock.calls[0][1];

    await Promise.resolve();

    return {sync, editor, postMessage, change, close, uri};
}

describe('editor sync', () => {
    it('preserves the original markup on save and undo after image parsing', async () => {
        const source = '* A\n* B\n\n![](img.png){width=100%}';
        const {sync, editor, postMessage, change, uri} = await open(source);
        const normalized = source.replace(/\*/g, '-');

        editor.getValue.mockReturnValue(normalized);
        change();
        sync.rememberSource();
        await Promise.resolve();

        expect(postMessage).not.toHaveBeenCalled();

        sync.save();

        expect(postMessage).toHaveBeenCalledWith({
            command: 'save',
            uri,
            text: source,
            changed: false,
        });

        editor.getValue.mockReturnValue('edited');
        change();
        await Promise.resolve();
        editor.getValue.mockReturnValue(normalized);
        change();
        await Promise.resolve();

        expect(postMessage).toHaveBeenLastCalledWith(
            expect.objectContaining({command: 'change', text: source}),
        );
    });

    it('saves the last keystroke before a queued change and ignores it after closing', async () => {
        const {sync, editor, postMessage, change, close, uri} = await open('initial');

        editor.getValue.mockReturnValue('last edit');
        change();
        sync.save();
        close();
        await Promise.resolve();

        expect(postMessage).toHaveBeenCalledExactlyOnceWith({
            command: 'save',
            uri,
            text: 'last edit',
            changed: true,
        });
    });

    it('does not send an external replacement back to the host as a local edit', async () => {
        const {sync, editor, postMessage, change} = await open('before');

        editor.replace.mockImplementation((text: string) => {
            editor.getValue.mockReturnValue(text);
            change();
        });
        sync.replace('external');
        await Promise.resolve();

        expect(postMessage).not.toHaveBeenCalled();

        sync.save();

        expect(postMessage).toHaveBeenCalledWith(
            expect.objectContaining({text: 'external', changed: false}),
        );
    });
});
