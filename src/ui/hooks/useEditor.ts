import type {
    MarkdownEditorMode,
    MarkdownEditorPreset,
    UseMarkdownEditorProps,
} from '@gravity-ui/markdown-editor';

import {htmlBlockDefaultSanitizer} from '@diplodoc/html-extension';
import {useMarkdownEditor} from '@gravity-ui/markdown-editor';
import {Color, colorMarkName} from '@gravity-ui/markdown-editor/wysiwyg/extensions';
import {YfmHtmlBlock} from '@gravity-ui/markdown-editor-yfm-html-block-extension';
import {LatexExtension} from '@gravity-ui/markdown-editor-yfm-latex-extension';
import {Mermaid} from '@gravity-ui/markdown-editor-yfm-mermaid-extension';
import {YfmPageConstructorExtension} from '@gravity-ui/markdown-editor-yfm-page-constructor-extension';
import {useCallback, useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';

import {lang} from '../../i18n';
import {YfmComment} from '../../extensions/yfm-comment';
import {YfmInclude} from '../../extensions/yfm-include';
import {YfmFrontmatter} from '../../extensions/yfm-frontmatter';
import {YfmDirective} from '../../extensions/yfm-directive';
import {YfmTables} from '../../extensions/yfm-tables';
import {YfmVideo} from '../../extensions/yfm-video';
import {YfmImageReparse} from '../../extensions/yfm-image-reparse';
import {YfmLinks} from '../../extensions/yfm-links';
import {YfmLiquidInline} from '../../extensions/yfm-liquid-inline';
import {YfmSerializer} from '../../extensions/yfm-serializer';
import {isTrustedOrigin, resolveMediaSrc} from '../utils';

interface EditorParams {
    setFileName: (name: string) => void;
    preset?: MarkdownEditorPreset;
    mode?: MarkdownEditorMode;
}

declare const acquireVsCodeApi: () => {
    postMessage: (message: unknown) => void;
    getState: () => unknown;
    setState: (state: unknown) => void;
};

const vscodeApi = acquireVsCodeApi();

export function useEditor({setFileName, preset, mode}: EditorParams) {
    const [source, setSource] = useState<{
        uri: string;
        markup: string;
        mode: MarkdownEditorMode;
        toolbarVisible: boolean;
    }>();
    const lastContent = useRef('');
    const onReparse = useRef<() => void>(undefined);
    const initial = useRef({value: '', markup: ''});
    const imageDirUriRef = useRef<string | undefined>(undefined);

    const resolveImageSrc = useCallback(
        (src: string): string => resolveMediaSrc(imageDirUriRef.current, src),
        [],
    );

    const options: UseMarkdownEditorProps = {
        preset: preset ?? 'yfm',
        md: {
            html: true,
        },
        initial: {
            mode: source?.mode ?? mode ?? 'wysiwyg',
            markup: source?.markup,
            toolbarVisible: source?.toolbarVisible,
        },
        wysiwygConfig: {
            escapeConfig: {
                commonEscape: /.^/,
                startOfLineEscape: /.^/,
            },
            extensions: (builder) => {
                builder.use(Color);
                builder.overrideMarkSpec(colorMarkName, (prev) => ({
                    ...prev,
                    toDOM(mark) {
                        const color = mark.attrs[colorMarkName];

                        return ['span', {style: `color: ${color};`, 'data-color': color}, 0];
                    },
                }));
                builder.use(LatexExtension, {
                    loadRuntimeScript: () => {
                        import('@diplodoc/latex-extension/runtime');
                        import('@diplodoc/latex-extension/runtime/styles');
                    },
                });
                builder.use(Mermaid, {
                    loadRuntimeScript: () => {
                        import('@diplodoc/mermaid-extension/runtime');
                    },
                });
                builder.use(YfmPageConstructorExtension, {
                    transformerOptions: {lang},
                });
                builder.use(YfmComment);
                builder.use(YfmHtmlBlock, {sanitize: htmlBlockDefaultSanitizer});
                builder.use(YfmInclude);
                builder.use(YfmFrontmatter);
                builder.use(YfmDirective);
                builder.use(YfmLiquidInline);
                builder.use(YfmTables);
                builder.use(YfmVideo);
                builder.use(YfmImageReparse, () => onReparse.current?.());
                builder.use(YfmLinks);
                builder.use(YfmSerializer);
                builder.overrideNodeSpec('paragraph', (prev) => ({
                    ...prev,
                    attrs: {...prev.attrs, id: {default: null}},
                }));
                builder.overrideNodeSerializerSpec(
                    'paragraph',
                    (prev) => (state, node, parent, index) => {
                        prev(state, node, parent, index);

                        const id = node.attrs?.id;

                        if (id && typeof id === 'string') {
                            if (state.out.endsWith('\n')) {
                                state.out = state.out.slice(0, -1) + ` {#${id}}\n`;
                            } else {
                                state.out += ` {#${id}}`;
                            }
                        }
                    },
                );
            },
            extensionOptions: {
                imgSize: {
                    resolveImageSrc,
                },
            },
        },
    };

    const uri = source?.uri;
    const editor = useMarkdownEditor(options, [uri]);
    const rememberSource = useCallback(
        (markup: string) => {
            initial.current = {value: editor.getValue(), markup};
            lastContent.current = markup;
        },
        [editor],
    );

    const readContent = useCallback(() => {
        const value = editor.getValue();

        return value === initial.current.value ? initial.current.markup : value;
    }, [editor]);

    const save = useCallback(() => {
        const text = readContent();
        const changed = text !== lastContent.current;

        lastContent.current = text;
        vscodeApi.postMessage({command: 'save', uri, text, changed});
    }, [readContent, uri]);

    useEffect(() => {
        let active = true;

        onReparse.current = () => rememberSource(lastContent.current);

        queueMicrotask(() => {
            if (active) {
                rememberSource(source?.markup ?? '');
            }
        });

        function sendChange() {
            queueMicrotask(() => {
                if (!active) {
                    return;
                }

                const text = readContent();

                if (text !== lastContent.current) {
                    lastContent.current = text;
                    vscodeApi.postMessage({command: 'change', uri, text});
                }
            });
        }

        editor.on('change', sendChange);

        return () => {
            active = false;
            onReparse.current = undefined;
            editor.off('change', sendChange);
        };
    }, [editor, uri, source, readContent, rememberSource]);

    useEffect(() => {
        function onMessage(event: MessageEvent) {
            if (!isTrustedOrigin(event.origin)) {
                return;
            }

            const {command, text, fileName: name, mode, imageDirUri} = event.data ?? {};

            if (command === 'setContent') {
                setFileName(name ?? '');
                imageDirUriRef.current = imageDirUri as string | undefined;

                if (event.data.uri !== uri) {
                    flushSync(() => {
                        setSource({
                            uri: event.data.uri,
                            markup: text ?? '',
                            mode: editor.currentMode,
                            toolbarVisible: editor.toolbarVisible,
                        });
                    });

                    return;
                }

                editor.replace(text ?? '');
                rememberSource(text ?? '');
            } else if (command === 'setMode' && mode) {
                editor.setEditorMode(mode);
            }
        }

        window.addEventListener('message', onMessage);

        return () => window.removeEventListener('message', onMessage);
    }, [editor, uri, setFileName, rememberSource]);

    useEffect(() => {
        vscodeApi.postMessage({command: 'ready'});
    }, []);

    return {editor, save};
}
