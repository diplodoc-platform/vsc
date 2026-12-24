import type {Action} from '@gravity-ui/markdown-editor/wysiwyg/core';
import type {yfmCommentAction} from './yfm-comment/const';
import type {yfmFrontmatterAction} from './yfm-frontmatter/const';
import type {yfmIncludeAction} from './yfm-include/const';

declare global {
    namespace WysiwygEditor {
        interface Actions {
            [yfmCommentAction]: Action;
            [yfmFrontmatterAction]: Action;
            [yfmIncludeAction]: Action;
        }
    }
}
