import * as vscode from 'vscode';

import {isOrphanCandidate, readBlocksYaml} from './collector';

export class OrphanDecorationProvider implements vscode.FileDecorationProvider {
    onDidChangeFileDecorations: vscode.Event<vscode.Uri | vscode.Uri[] | undefined>;

    private _onDidChange = new vscode.EventEmitter<vscode.Uri | vscode.Uri[] | undefined>();
    private referencedFiles = new Set<string>();
    private active = false;

    constructor() {
        this.onDidChangeFileDecorations = this._onDidChange.event;
    }

    invalidate(uri?: vscode.Uri) {
        if (this.active) {
            this._onDidChange.fire(uri);
        }
    }

    update(referenced: Set<string>) {
        const oldReferenced = this.referencedFiles;
        const wasActive = this.active;

        this.referencedFiles = referenced;

        this.active = referenced.size > 0;

        if (this.active !== wasActive) {
            this._onDidChange.fire(undefined);

            return;
        }

        if (!this.active) {
            return;
        }

        const changed: vscode.Uri[] = [];

        for (const path of referenced) {
            if (!oldReferenced.has(path)) {
                changed.push(vscode.Uri.file(path));
            }
        }

        for (const path of oldReferenced) {
            if (!referenced.has(path)) {
                changed.push(vscode.Uri.file(path));
            }
        }

        if (changed.length > 0) {
            this._onDidChange.fire(changed);
        }
    }

    async provideFileDecoration(
        uri: vscode.Uri,
        token: vscode.CancellationToken,
    ): Promise<vscode.FileDecoration | undefined> {
        if (
            !this.active ||
            token.isCancellationRequested ||
            !isOrphanCandidate(uri, this.referencedFiles)
        ) {
            return;
        }

        if (uri.fsPath.endsWith('.yaml') && !(await readBlocksYaml(uri, token))) {
            return;
        }

        return new vscode.FileDecoration(
            '?',
            'Not referenced in toc.yaml or included via {% include %}',
            new vscode.ThemeColor('editorWarning.foreground'),
        );
    }
}
