import type {ToolbarItem} from '@gravity-ui/markdown-editor/toolbars';

import {Comment} from '@gravity-ui/icons';

import {yfmCommentAction} from './const';

export const wYfmCommentItemData: ToolbarItem = {
    view: {
        title: 'Comment',
        icon: {data: Comment},
    },
    wysiwyg: {
        exec: (e) => e.actions[yfmCommentAction].run(),
        isActive: (e) => e.actions[yfmCommentAction].isActive(),
        isEnable: (e) => e.actions[yfmCommentAction].isEnable(),
    },
};
