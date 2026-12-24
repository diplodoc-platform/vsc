import type {ToolbarItem} from '@gravity-ui/markdown-editor/toolbars';

import {FileArrowRight} from '@gravity-ui/icons';

import {yfmIncludeAction} from './const';

export const wYfmIncludeItemData: ToolbarItem = {
    view: {
        title: 'Include',
        icon: {data: FileArrowRight},
    },
    wysiwyg: {
        exec: (e) => e.actions[yfmIncludeAction].run(),
        isActive: (e) => e.actions[yfmIncludeAction].isActive(),
        isEnable: (e) => e.actions[yfmIncludeAction].isEnable(),
    },
};
