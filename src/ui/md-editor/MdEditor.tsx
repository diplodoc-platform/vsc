import type {ToolbarsPreset} from '@gravity-ui/markdown-editor';

import {MarkdownEditorView} from '@gravity-ui/markdown-editor';
import {ActionName, ToolbarName, yfm} from '@gravity-ui/markdown-editor/toolbars';
import {toolbarYfmHtmlBlockItem} from '@gravity-ui/markdown-editor-yfm-html-block-extension';
import {
    latexBlockItemView,
    latexBlockItemWysiwyg,
    latexInlineItemView,
    latexInlineItemWysiwyg,
    latexListItemView,
} from '@gravity-ui/markdown-editor-yfm-latex-extension';
import {toolbarMermaidItem} from '@gravity-ui/markdown-editor-yfm-mermaid-extension';
import {
    pageConstructorItemView,
    pageConstructorItemWysiwyg,
} from '@gravity-ui/markdown-editor-yfm-page-constructor-extension';
import {Provider, Toaster, ToasterProvider} from '@gravity-ui/uikit';
import {useMemo, useState} from 'react';

import {yfmCommentAction} from '../../extensions/yfm-comment/const';
import {wYfmCommentItemData} from '../../extensions/yfm-comment/toolbar';
import {yfmIncludeAction} from '../../extensions/yfm-include/const';
import {wYfmIncludeItemData} from '../../extensions/yfm-include/toolbar';
import {wYfmVideoItemData} from '../../extensions/yfm-video/toolbar';
import {ErrorBoundary} from '../error/ErrorBoundary';
import {useVscodeTheme} from '../useVscodeTheme';
import {editorShortcuts, useShortcuts} from '../shortcuts';
import {Header} from '../header/Header';
import {useEditor} from '../hooks/useEditor';

import styles from './MdEditor.module.scss';

const toaster = new Toaster();

const hidden = new Set<string>([ActionName.checkbox, ActionName.file, ActionName.underline]);
const formulas = ['latexInline', 'latexBlock'];
const main = yfm.orders[ToolbarName.wysiwygMain].map((group) =>
    group.filter((item) => typeof item !== 'string' || !hidden.has(item)),
);

main[main.length - 1].push(
    {id: 'latex', items: formulas},
    'mermaid',
    'htmlBlock',
    'pageConstructor',
    yfmIncludeAction,
    'video',
    yfmCommentAction,
);

const toolbarsPreset: ToolbarsPreset = {
    items: {
        ...yfm.items,
        latex: {view: latexListItemView},
        latexInline: {
            view: {...latexInlineItemView, aliases: ['math_inline', 'inline math']},
            wysiwyg: latexInlineItemWysiwyg,
        },
        latexBlock: {
            view: {...latexBlockItemView, aliases: ['math_block', 'math block']},
            wysiwyg: latexBlockItemWysiwyg,
        },
        mermaid: toolbarMermaidItem,
        htmlBlock: toolbarYfmHtmlBlockItem,
        pageConstructor: {view: pageConstructorItemView, wysiwyg: pageConstructorItemWysiwyg},
        [yfmIncludeAction]: wYfmIncludeItemData,
        video: wYfmVideoItemData,
        [yfmCommentAction]: wYfmCommentItemData,
    },
    orders: {
        ...yfm.orders,
        [ToolbarName.wysiwygMain]: main,
        [ToolbarName.wysiwygSlash]: [
            ...yfm.orders[ToolbarName.wysiwygSlash].map((group) =>
                group.filter((item) => item !== ActionName.checkbox && item !== ActionName.file),
            ),
            [
                ...formulas,
                'mermaid',
                'pageConstructor',
                'htmlBlock',
                yfmIncludeAction,
                yfmCommentAction,
            ],
        ],
    },
};

const slashAliases: Record<string, string> = {
    [ActionName.paragraph]: 'text',
    [ActionName.horizontalRule]: 'separator',
    [ActionName.liftListItem]: 'lift item',
    [ActionName.sinkListItem]: 'sink item',
};

for (const [id, item] of Object.entries(toolbarsPreset.items)) {
    const alias = slashAliases[id] ?? id.replace(/([a-z])([A-Z0-9])/g, '$1 $2');

    if (alias !== id) {
        const {view} = item;

        toolbarsPreset.items[id] = {
            ...item,
            view: {...view, aliases: [...(view.aliases ?? []), alias]},
        };
    }
}

function MdEditor() {
    const [fileName, setFileName] = useState<string>('');

    const {editor, save} = useEditor({setFileName});

    const commands = useMemo(
        () => [
            ...editorShortcuts,
            {
                action: 'save',
                key: 's',
                cmdOrCtrl: true,
                handler: save,
            },
        ],
        [save],
    );

    useShortcuts(commands, editor);

    return (
        <div className={styles.mdEditor}>
            <Header fileName={fileName} />
            <div className={styles.content}>
                <MarkdownEditorView
                    stickyToolbar
                    autofocus
                    editor={editor}
                    toolbarsPreset={toolbarsPreset}
                />
            </div>
        </div>
    );
}

export function App() {
    const theme = useVscodeTheme();

    return (
        <Provider theme={theme}>
            <ToasterProvider toaster={toaster}>
                <ErrorBoundary>
                    <MdEditor />
                </ErrorBoundary>
            </ToasterProvider>
        </Provider>
    );
}
