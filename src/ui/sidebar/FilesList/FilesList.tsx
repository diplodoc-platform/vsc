import {List, Text} from '@gravity-ui/uikit';

import {getFilesMap} from '../../utils';

import styles from './FilesList.module.scss';

interface FilesListProps {
    fileName: string;
    files: string[];
    onFileClick: (file: string) => void;
}

function getFileName(file: string) {
    return file.slice(file.lastIndexOf('/') + 1);
}

function renderFile(file: string) {
    return <Text variant="body-2">{getFileName(file)}</Text>;
}

export function FilesList({fileName, files, onFileClick}: FilesListProps) {
    const filesMap = getFilesMap(fileName, files);

    return (
        <div className={styles.filesList}>
            {Array.from(filesMap.entries()).map(([dir, files]) => (
                <div key={dir}>
                    {dir !== '' && (
                        <Text variant="body-2" className={styles.dir}>
                            {dir + ':'}
                        </Text>
                    )}
                    <List
                        aria-label={dir || '/'}
                        size="s"
                        className={styles.filesItems}
                        items={files}
                        getItemContent={renderFile}
                        getItemTextValue={getFileName}
                        onItemAction={onFileClick}
                    />
                </div>
            ))}
        </div>
    );
}
