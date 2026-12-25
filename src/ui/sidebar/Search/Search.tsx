import {TextInput} from '@gravity-ui/uikit';

import {t} from '../../../i18n';

interface SearchProps {
    fileName: string;
    setFileName: (file: string) => void;
}

export function Search({fileName, setFileName}: SearchProps) {
    return (
        <TextInput
            size="l"
            controlProps={{'aria-label': t('sidebar.search_placeholder')}}
            placeholder={t('sidebar.search_placeholder')}
            autoComplete={true}
            hasClear={true}
            value={fileName}
            onUpdate={setFileName}
        />
    );
}
