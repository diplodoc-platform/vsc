import {nodeTypeFactory} from '@gravity-ui/markdown-editor/wysiwyg/utils';

export const yfmFrontmatterNodeName = 'yfm-frontmatter';
export {yfmFrontmatterTokenName} from './plugin';
export const yfmFrontmatterAction = 'createFrontmatter';
export const yfmFrontmatterNodeType = nodeTypeFactory(yfmFrontmatterNodeName);
