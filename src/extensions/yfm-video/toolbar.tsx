import type {ToolbarItem} from '@gravity-ui/markdown-editor/toolbars';

import {Video} from '@gravity-ui/icons';
import {ToolbarDataType} from '@gravity-ui/markdown-editor/common/toolbar';

import {VideoForm} from './VideoForm';

const view = {
    type: ToolbarDataType.ButtonPopup,
    title: 'Video',
    icon: {data: Video},
};

export const wYfmVideoItemData: ToolbarItem<typeof ToolbarDataType.ButtonPopup> = {
    view,
    wysiwyg: {
        isActive: (e) => e.actions.video.isActive(),
        isEnable: (e) => e.actions.video.isEnable(),
        renderPopup: ({editor, anchorElement, hide}) => (
            <VideoForm editor={editor} anchorElement={anchorElement} hide={hide} />
        ),
    },
};
