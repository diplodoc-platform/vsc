import {MarkdownEditorView} from '@gravity-ui/markdown-editor';
import {Provider, Toaster, ToasterProvider} from '@gravity-ui/uikit';
import {useMemo, useState} from 'react';

import {ErrorBoundary} from '../error/ErrorBoundary';
import {useVscodeTheme} from '../useVscodeTheme';
import {Header} from '../header/Header';
import {useShortcuts} from '../shortcuts';
import {useEditor} from '../hooks/useEditor';

import styles from './TocEditor.module.scss';

const toaster = new Toaster();

function TocEditor() {
    const [fileName, setFileName] = useState<string>('');

    const {editor, save} = useEditor({
        setFileName,
        mode: 'markup',
    });

    const commands = useMemo(
        () => [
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
        <div className={styles.tocEditor}>
            <Header fileName={fileName} />
            <div className={styles.content}>
                <MarkdownEditorView
                    stickyToolbar
                    autofocus
                    editor={editor}
                    settings={['toolbar']}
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
                    <TocEditor />
                </ErrorBoundary>
            </ToasterProvider>
        </Provider>
    );
}
