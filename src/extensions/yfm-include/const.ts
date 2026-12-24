import {nodeTypeFactory} from '@gravity-ui/markdown-editor/wysiwyg/utils';

export const yfmIncludeNodeName = 'yfm-include';
export {yfmIncludeTokenName} from './plugin';
export const yfmIncludeAction = 'toYfmInclude';
export const yfmIncludeNodeType = nodeTypeFactory(yfmIncludeNodeName);
