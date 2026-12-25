import type {ExtensionAuto} from '@gravity-ui/markdown-editor/wysiwyg/core';

import {
    yfmDirectiveNodeName,
    yfmDirectiveTokenName,
    yfmLiquidTagNodeName,
    yfmLiquidTagTokenName,
} from './const';
import {yfmDirectivePlugin} from './plugin';

export const YfmDirective: ExtensionAuto = (builder) => {
    builder
        .configureMd((md) => md.use(yfmDirectivePlugin))
        .addNodeSpec(yfmDirectiveNodeName, () => ({
            attrs: {directiveName: {default: ''}},
            content: 'text*',
            group: 'block',
            code: true,
            marks: '',
            selectable: true,
            escapeText: false,
            parseDOM: [
                {
                    tag: 'div.yfm-directive',
                    preserveWhitespace: 'full' as const,
                    getAttrs: (dom) => ({
                        directiveName: (dom as HTMLElement).dataset.directive ?? '',
                    }),
                },
            ],
            toDOM(node) {
                return [
                    'div',
                    {class: 'yfm-directive', 'data-directive': node.attrs.directiveName},
                    ['code', 0],
                ];
            },
        }))
        .addMarkdownTokenParserSpec(yfmDirectiveTokenName, () => ({
            name: yfmDirectiveNodeName,
            type: 'block' as const,
            noCloseToken: true,
            getAttrs: (token) => ({directiveName: token.info}),
        }))
        .addNodeSerializerSpec(yfmDirectiveNodeName, () => (state, node) => {
            state.write(`::: ${node.attrs.directiveName}\n`);
            state.text(node.textContent, false);
            state.write('\n:::');
            state.closeBlock(node);
        })
        .addNodeSpec(yfmLiquidTagNodeName, () => ({
            content: 'text*',
            group: 'block',
            code: true,
            marks: '',
            selectable: true,
            escapeText: false,
            parseDOM: [
                {
                    tag: 'div.yfm-liquid-tag',
                    preserveWhitespace: 'full' as const,
                },
            ],
            toDOM() {
                return ['div', {class: 'yfm-liquid-tag'}, ['code', 0]];
            },
        }))
        .addMarkdownTokenParserSpec(yfmLiquidTagTokenName, () => ({
            name: yfmLiquidTagNodeName,
            type: 'block' as const,
            noCloseToken: true,
        }))
        .addNodeSerializerSpec(yfmLiquidTagNodeName, () => (state, node) => {
            state.text(node.textContent, false);
            state.closeBlock(node);
        });
};
