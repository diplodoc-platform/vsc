import {watch} from 'fs';
import * as vscode from 'vscode';

import {debounce, debounceByKey, isBlocksYaml} from '../../utils';
import {clearExcludeDirsCache, clearYfmRootCache, isInExcludedDir} from '../utils';
import * as telemetry from '../telemetry';
import {EVENTS} from '../telemetry/constants';

import {collectReferencedFiles, isOrphanCandidate} from './collector';
import {OrphanDecorationProvider} from './decorator';
import {ORPHAN_DIAGNOSTIC_MESSAGE, OrphanCodeActionProvider} from './code-actions';
import {handleFileDeleted} from './on-delete';
import {handleFileRenamed} from './on-rename';
import {createBulkOperationDetector} from './bulk-detector';
import {
    BULK_OPERATION_THRESHOLD,
    BULK_OPERATION_WINDOW_MS,
    DELETE_FLUSH_DELAY_MS,
} from './constants';
import {findVcsDir, isVcsOperationInProgress} from './utils';

export function activate(context: vscode.ExtensionContext) {
    const decorator = new OrphanDecorationProvider();
    const codeActions = new OrphanCodeActionProvider();
    const diagnostics = vscode.languages.createDiagnosticCollection('diplodoc-orphans');

    codeActions.activate(context);

    let lastReferenced = new Set<string>();
    let tocSources = new Set<string>();

    function updateDiagnostic(document: vscode.TextDocument) {
        const {uri, languageId} = document;

        if (uri.scheme !== 'file' || (languageId !== 'markdown' && languageId !== 'yaml')) {
            return;
        }

        diagnostics.delete(uri);

        if (
            !isOrphanCandidate(uri, lastReferenced) ||
            (uri.fsPath.endsWith('.yaml') && !isBlocksYaml(document))
        ) {
            return;
        }

        const diagnostic = new vscode.Diagnostic(
            new vscode.Range(0, 0, 0, Number.MAX_SAFE_INTEGER),
            ORPHAN_DIAGNOSTIC_MESSAGE,
            vscode.DiagnosticSeverity.Warning,
        );
        diagnostic.source = 'Diplodoc';
        diagnostics.set(uri, [diagnostic]);
    }

    async function refresh() {
        const sources = new Set<string>();
        const referenced = await collectReferencedFiles(sources);

        lastReferenced = referenced;
        tocSources = sources;

        decorator.update(referenced);
        codeActions.update(referenced);
        vscode.workspace.textDocuments.forEach(updateDiagnostic);
    }

    const debouncedRefresh = debounce(refresh, 500);
    const updateYaml = debounceByKey(updateDiagnostic, 200, (doc) => doc.uri.toString());

    const tocWatcher = vscode.workspace.createFileSystemWatcher('**/toc{,-*}.yaml');
    const mdWatcher = vscode.workspace.createFileSystemWatcher('**/*.md');
    const yamlWatcher = vscode.workspace.createFileSystemWatcher('**/*.yaml');
    const yfmWatcher = vscode.workspace.createFileSystemWatcher('**/.yfm');

    function onYamlChanged(uri: vscode.Uri) {
        decorator.invalidate(uri);

        if (tocSources.has(uri.fsPath)) {
            debouncedRefresh();
        }
    }

    function resetProject() {
        clearYfmRootCache();
        clearExcludeDirsCache();
        decorator.invalidate();
        debouncedRefresh();
    }

    const renamedPaths = new Set<string>();

    const bulkDetector = createBulkOperationDetector({
        threshold: BULK_OPERATION_THRESHOLD,
        windowMs: BULK_OPERATION_WINDOW_MS,
    });

    let gitSwitching = false;
    let switchTimeout: ReturnType<typeof setTimeout> | undefined;

    function onGitDirChange(_event: string, filename: string | null) {
        if (!filename) {
            return;
        }

        const isHeadChange = filename === 'HEAD' || filename === 'HEAD.lock';
        const isRebaseActive = isVcsOperationInProgress(
            (vscode.workspace.workspaceFolders ?? []).map((f) => f.uri.fsPath),
        );

        if (isHeadChange || isRebaseActive) {
            gitSwitching = true;

            if (switchTimeout) {
                clearTimeout(switchTimeout);
            }

            const delay = isRebaseActive ? 5000 : 2000;

            switchTimeout = setTimeout(() => {
                gitSwitching = false;
                switchTimeout = undefined;
            }, delay);
        }
    }

    for (const folder of vscode.workspace.workspaceFolders ?? []) {
        const vcsDir = findVcsDir(folder.uri.fsPath);

        if (!vcsDir) {
            continue;
        }

        const vcsWatcher = watch(vcsDir, onGitDirChange);

        context.subscriptions.push({dispose: () => vcsWatcher.close()});
    }

    function isVcsOperationActive(): boolean {
        const paths = (vscode.workspace.workspaceFolders ?? []).map((f) => f.uri.fsPath);

        return gitSwitching || bulkDetector.isBulk() || isVcsOperationInProgress(paths);
    }

    const pendingDeletes = new Map<string, vscode.Uri>();

    async function flushDeletes() {
        const uris = [...pendingDeletes.values()];
        pendingDeletes.clear();

        if (uris.length === 0) {
            return;
        }

        if (isVcsOperationActive()) {
            debouncedRefresh();
            return;
        }

        for (const uri of uris) {
            if (renamedPaths.has(uri.fsPath)) {
                renamedPaths.delete(uri.fsPath);
                continue;
            }

            try {
                await handleFileDeleted(uri);
            } catch (error) {
                telemetry.sendException(error instanceof Error ? error : new Error(String(error)), {
                    event: EVENTS.ORPHAN_ERROR,
                    operation: 'delete',
                });
            }
        }

        debouncedRefresh();
    }

    const debouncedFlushDeletes = debounce(flushDeletes, DELETE_FLUSH_DELAY_MS);

    function onFileDeleted(uri: vscode.Uri) {
        if (isInExcludedDir(uri.fsPath)) {
            return;
        }

        bulkDetector.record();
        pendingDeletes.set(uri.fsPath, uri);
        debouncedFlushDeletes();
    }

    async function onFileRenamed(event: vscode.FileRenameEvent) {
        for (const {oldUri} of event.files) {
            renamedPaths.add(oldUri.fsPath);
        }

        if (event.files.length > 1 || isVcsOperationActive()) {
            debouncedRefresh();
            return;
        }

        for (const {oldUri, newUri} of event.files) {
            if (oldUri.fsPath.endsWith('.md') || oldUri.fsPath.endsWith('.yaml')) {
                try {
                    await handleFileRenamed(oldUri, newUri);
                } catch (error) {
                    telemetry.sendException(
                        error instanceof Error ? error : new Error(String(error)),
                        {event: EVENTS.ORPHAN_ERROR, operation: 'rename'},
                    );
                }
            }
        }

        debouncedRefresh();
    }

    context.subscriptions.push(
        diagnostics,
        vscode.window.registerFileDecorationProvider(decorator),
        tocWatcher,
        mdWatcher,
        yamlWatcher,
        yfmWatcher,
        tocWatcher.onDidChange(() => debouncedRefresh()),
        tocWatcher.onDidCreate(() => debouncedRefresh()),
        tocWatcher.onDidDelete(() => debouncedRefresh()),
        mdWatcher.onDidCreate(() => {
            bulkDetector.record();
            debouncedRefresh();
        }),
        mdWatcher.onDidDelete((uri) => onFileDeleted(uri)),
        mdWatcher.onDidChange(() => debouncedRefresh()),
        yamlWatcher.onDidCreate((uri) => {
            bulkDetector.record();
            onYamlChanged(uri);
        }),
        yamlWatcher.onDidDelete((uri) => {
            decorator.invalidate(uri);
            onFileDeleted(uri);
        }),
        yamlWatcher.onDidChange(onYamlChanged),
        yfmWatcher.onDidCreate(resetProject),
        yfmWatcher.onDidDelete(resetProject),
        yfmWatcher.onDidChange(resetProject),
        vscode.workspace.onDidChangeWorkspaceFolders(resetProject),
        vscode.workspace.onDidChangeConfiguration((e) => {
            if (
                e.affectsConfiguration('diplodoc.excludedDirs') ||
                e.affectsConfiguration('diplodoc.excludedFiles') ||
                e.affectsConfiguration('files.exclude')
            ) {
                resetProject();
            }
        }),
        vscode.workspace.onDidRenameFiles(onFileRenamed),
        vscode.workspace.onDidOpenTextDocument(updateDiagnostic),
        vscode.workspace.onDidChangeTextDocument(({document, contentChanges}) => {
            if (document.languageId === 'yaml' && contentChanges.length) {
                updateYaml(document);
            }
        }),
        vscode.workspace.onDidCloseTextDocument((doc) => {
            updateYaml.clear(doc.uri.toString());
            diagnostics.delete(doc.uri);
        }),
    );

    refresh();
}
