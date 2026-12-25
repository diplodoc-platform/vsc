import type {ExtensionAuto} from '@gravity-ui/markdown-editor/wysiwyg/core';

import {describe, expect, it, vi} from 'vitest';

import {YfmSerializer} from './index';

type ExtensionBuilder = Parameters<ExtensionAuto>[0];
type SerializerFn = (state: unknown, node: unknown, parent: unknown, index: number) => void;
type SerializerCb = (prev: SerializerFn) => SerializerFn;

interface MockNode {
    type: {name: string};
    attrs: Record<string, unknown>;
    textContent: string;
    nodeSize: number;
}

function makeMockState() {
    let out = '';

    return {
        get out() {
            return out;
        },
        set out(value: string) {
            out = value;
        },
        write(text: string) {
            out += text;
        },
        ensureNewLine() {
            if (out.length && !out.endsWith('\n')) {
                out += '\n';
            }
        },
        renderInline(node: MockNode) {
            out += node.textContent;
        },
        closeBlock: vi.fn(),
    };
}

function makeNode(attrs: Record<string, unknown> = {}, text = '', nodeSize?: number): MockNode {
    return {
        type: {name: 'mock'},
        attrs,
        textContent: text,
        nodeSize: nodeSize ?? (text ? 2 + text.length : 2),
    };
}

function getSerializer(nodeName: string): SerializerFn {
    let fn: SerializerFn = () => {};
    const builder = {
        configureMd: vi.fn(),
        overrideNodeSerializerSpec(name: string, cb: SerializerCb) {
            if (name === nodeName) {
                fn = cb(() => {
                    throw new Error('prev should not be called for empty nodes');
                });
            }

            return builder;
        },
    };

    // eslint-disable-next-line new-cap
    YfmSerializer(builder as unknown as ExtensionBuilder);

    return fn;
}

describe('YfmSerializer', () => {
    it('registers all overrides', () => {
        const overrides: string[] = [];
        const builder = {
            configureMd: vi.fn(),
            overrideNodeSerializerSpec(name: string) {
                overrides.push(name);
                return builder;
            },
        };

        // eslint-disable-next-line new-cap
        YfmSerializer(builder as unknown as ExtensionBuilder);

        expect(overrides).toContain('bullet_list');
        expect(overrides).toContain('yfm_note_title');
        expect(overrides).toContain('yfm_cut_title');
    });
});

describe('yfm_note_title serializer fix', () => {
    const serialize = getSerializer('yfm_note_title');

    it('writes empty quotes for empty note title', () => {
        const state = makeMockState();
        const node = makeNode({}, '');
        const parent = makeNode({'note-type': 'info'});

        serialize(state, node, parent, 0);

        expect(state.out).toBe('{% note info "" %}\n\n');
    });

    it('preserves note type in empty title output', () => {
        const state = makeMockState();
        const node = makeNode({}, '');
        const parent = makeNode({'note-type': 'warning'});

        serialize(state, node, parent, 0);

        expect(state.out).toBe('{% note warning "" %}\n\n');
    });

    it('calls prev for non-empty note title', () => {
        const prevCalled = {value: false};
        const builder = {
            configureMd: vi.fn(),
            overrideNodeSerializerSpec(name: string, cb: SerializerCb) {
                if (name === 'yfm_note_title') {
                    const fn = cb(() => {
                        prevCalled.value = true;
                    });

                    fn({}, makeNode({}, 'My title', 10), makeNode({'note-type': 'info'}), 0);
                }

                return builder;
            },
        };

        // eslint-disable-next-line new-cap
        YfmSerializer(builder as unknown as ExtensionBuilder);

        expect(prevCalled.value).toBe(true);
    });
});

describe('yfm_cut_title serializer fix', () => {
    const serialize = getSerializer('yfm_cut_title');

    it('writes empty quotes for empty cut title with tag syntax', () => {
        const state = makeMockState();
        const node = makeNode({}, '');
        const parent = makeNode({'data-markup': '{%'});

        serialize(state, node, parent, 0);

        expect(state.out).toBe('{% cut "" %}\n\n');
    });

    it('writes empty brackets for empty cut title with directive syntax', () => {
        const state = makeMockState();
        const node = makeNode({}, '');
        const parent = makeNode({'data-markup': ':::'});

        serialize(state, node, parent, 0);

        expect(state.out).toBe(':::cut []\n');
    });

    it('calls prev for non-empty cut title', () => {
        const prevCalled = {value: false};
        const builder = {
            configureMd: vi.fn(),
            overrideNodeSerializerSpec(name: string, cb: SerializerCb) {
                if (name === 'yfm_cut_title') {
                    const fn = cb(() => {
                        prevCalled.value = true;
                    });

                    fn({}, makeNode({}, 'Click me', 12), makeNode({'data-markup': '{%'}), 0);
                }

                return builder;
            },
        };

        // eslint-disable-next-line new-cap
        YfmSerializer(builder as unknown as ExtensionBuilder);

        expect(prevCalled.value).toBe(true);
    });
});

describe('bullet_list serializer', () => {
    it('always renders list items with dash regardless of bullet attr', () => {
        const renderedItems: string[] = [];
        const state = {
            ...makeMockState(),
            renderList(_node: unknown, _delim: string, firstDelim: () => string) {
                renderedItems.push(firstDelim());
            },
        };

        const serialize = getSerializer('bullet_list');
        const node = makeNode({bullet: '*'});

        serialize(state, node, makeNode(), 0);

        expect(renderedItems[0]).toBe('- ');
    });
});

describe('image serializer', () => {
    function makeImageState() {
        let out = '';
        return {
            get out() {
                return out;
            },
            write(text: string) {
                out += text;
            },
            esc: (s: string) => s.replace(/([_*[\]])/g, '\\$1'),
            quote: (s: string) => `"${s}"`,
        };
    }

    it('does not markdown-escape underscores in the src', () => {
        const state = makeImageState();
        const serialize = getSerializer('image');

        serialize(state, makeNode({src: '../_assets/plugin.png'}), makeNode(), 0);

        expect(state.out).toBe('![](../_assets/plugin.png)');
    });

    it('preserves the YFM size suffix', () => {
        const state = makeImageState();
        const serialize = getSerializer('image');

        serialize(
            state,
            makeNode({src: '../_assets/x.png', width: '600', height: null}),
            makeNode(),
            0,
        );

        expect(state.out).toBe('![](../_assets/x.png =600x)');
    });

    it('escapes the alt text but keeps title and size', () => {
        const state = makeImageState();
        const serialize = getSerializer('image');

        serialize(
            state,
            makeNode({src: 'a_b.png', alt: 'x_y', title: 'T', width: null, height: '80'}),
            makeNode(),
            0,
        );

        expect(state.out).toBe('![x\\_y](a_b.png "T" =x80)');
    });
});
