import type {ActionStorage} from '@gravity-ui/markdown-editor/wysiwyg/core';

import {useState} from 'react';
import {useTargetZIndex} from '@gravity-ui/markdown-editor/common/react-utils';
import {Button, Popup, TextInput} from '@gravity-ui/uikit';

import {t} from '../../i18n';

import {detectVideoService} from './detect';
import styles from './VideoForm.module.scss';

type VideoFormProps = {
    editor: ActionStorage;
    hide: () => void;
    anchorElement: HTMLElement | null;
};

export const VideoForm: React.FC<VideoFormProps> = ({editor, anchorElement, hide}) => {
    const [url, setUrl] = useState('');
    const zIndex = useTargetZIndex('sticky-toolbar');

    const submit = () => {
        const value = url.trim();

        if (!value) {
            return;
        }

        editor.actions.video.run({service: detectVideoService(value), url: value});
        hide();
    };

    return (
        <Popup
            open
            initialFocus={0}
            zIndex={zIndex}
            anchorElement={anchorElement}
            placement={['bottom-start', 'bottom-end']}
            onOpenChange={(open) => {
                if (!open) {
                    hide();
                }
            }}
        >
            <div className={styles.form}>
                <TextInput
                    controlProps={{'aria-label': t('editor.video_url')}}
                    size="m"
                    value={url}
                    onUpdate={setUrl}
                    placeholder="https://..."
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            submit();
                        }
                    }}
                />
                <Button view="action" size="m" onClick={submit}>
                    Insert
                </Button>
            </div>
        </Popup>
    );
};
