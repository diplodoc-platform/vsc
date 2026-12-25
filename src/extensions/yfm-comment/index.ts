import type {ActionSpec, ExtensionAuto} from '@gravity-ui/markdown-editor/wysiwyg/core';

import {
    yfmCommentAction,
    yfmCommentNodeName,
    yfmCommentNodeType,
    yfmCommentTokenName,
} from './const';
import {yfmCommentPlugin} from './plugin';

const addYfmComment: ActionSpec = {
    isEnable(state) {
        return state.selection.empty;
    },
    run(state, dispatch) {
        const type = yfmCommentNodeType(state.schema);
        const node = type.create(null, state.schema.text('[//]: # (Comment text)'));

        dispatch(state.tr.replaceSelectionWith(node).scrollIntoView());
    },
};

export const YfmComment: ExtensionAuto = (builder) => {
    builder
        .configureMd((md) => md.use(yfmCommentPlugin))
        .addNodeSpec(yfmCommentNodeName, () => ({
            content: 'text*',
            group: 'block',
            code: true,
            marks: '',
            selectable: true,
            escapeText: false,
            parseDOM: [
                {
                    tag: 'div.yfm-comment',
                    preserveWhitespace: 'full' as const,
                },
            ],
            toDOM() {
                return ['div', {class: 'yfm-comment'}, ['code', 0]];
            },
        }))
        .addMarkdownTokenParserSpec(yfmCommentTokenName, () => ({
            name: yfmCommentNodeName,
            type: 'block' as const,
            noCloseToken: true,
        }))
        .addNodeSerializerSpec(yfmCommentNodeName, () => (state, node) => {
            state.text(node.textContent, false);
            state.closeBlock(node);
        });

    builder.addAction(yfmCommentAction, () => addYfmComment);
};
