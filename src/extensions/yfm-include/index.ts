import type {ActionSpec, ExtensionAuto} from '@gravity-ui/markdown-editor/wysiwyg/core';

import {
    yfmIncludeAction,
    yfmIncludeNodeName,
    yfmIncludeNodeType,
    yfmIncludeTokenName,
} from './const';
import {yfmIncludePlugin} from './plugin';

const addYfmInclude: ActionSpec = {
    isEnable(state) {
        return state.selection.empty;
    },
    run(state, dispatch) {
        const type = yfmIncludeNodeType(state.schema);
        const node = type.create(null, state.schema.text('{% include []() %}'));

        dispatch(state.tr.replaceSelectionWith(node).scrollIntoView());
    },
};

export const YfmInclude: ExtensionAuto = (builder) => {
    builder
        .configureMd((md) => md.use(yfmIncludePlugin))
        .addNodeSpec(yfmIncludeNodeName, () => ({
            content: 'text*',
            group: 'block',
            code: true,
            marks: '',
            selectable: true,
            escapeText: false,
            parseDOM: [
                {
                    tag: 'div.yfm-include',
                    preserveWhitespace: 'full' as const,
                },
            ],
            toDOM() {
                return ['div', {class: 'yfm-include'}, ['code', 0]];
            },
        }))
        .addMarkdownTokenParserSpec(yfmIncludeTokenName, () => ({
            name: yfmIncludeNodeName,
            type: 'block' as const,
            noCloseToken: true,
        }))
        .addNodeSerializerSpec(yfmIncludeNodeName, () => (state, node) => {
            state.text(node.textContent, false);
            state.closeBlock(node);
        });

    builder.addAction(yfmIncludeAction, () => addYfmInclude);
};
