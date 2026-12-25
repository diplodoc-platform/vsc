import type {EditorInstance} from './shortcuts/types';

export function createEditorSync(
    editor: Pick<EditorInstance, 'getValue' | 'replace' | 'on' | 'off'>,
    source: {uri: string; markup: string} | undefined,
    vscode: {postMessage: (message: unknown) => void},
) {
    let lastContent = source?.markup ?? '';
    let original = lastContent;
    let normalized = lastContent;

    function rememberSource(markup = lastContent) {
        original = markup;
        normalized = editor.getValue();
        lastContent = markup;
    }

    function send(command: 'change' | 'save') {
        const value = editor.getValue();
        const text = value === normalized ? original : value;
        const changed = text !== lastContent;

        if (command === 'change' && !changed) {
            return;
        }

        lastContent = text;
        vscode.postMessage({command, uri: source?.uri, text, changed});
    }

    function subscribe() {
        let active = true;

        queueMicrotask(() => {
            if (active) {
                rememberSource();
            }
        });

        function sendChange() {
            queueMicrotask(() => {
                if (active) {
                    send('change');
                }
            });
        }

        editor.on('change', sendChange);

        return () => {
            active = false;
            editor.off('change', sendChange);
        };
    }

    function replace(markup: string) {
        editor.replace(markup);
        rememberSource(markup);
    }

    return {subscribe, replace, rememberSource, save: () => send('save')};
}
