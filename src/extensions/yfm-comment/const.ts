import {nodeTypeFactory} from '@gravity-ui/markdown-editor/wysiwyg/utils';

export const yfmCommentNodeName = 'yfm-comment';
export {yfmCommentTokenName} from './plugin';
export const yfmCommentAction = 'createYfmComment';
export const yfmCommentNodeType = nodeTypeFactory(yfmCommentNodeName);
