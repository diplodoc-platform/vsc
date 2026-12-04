import type {YAMLMap, YAMLSeq} from 'yaml';

import {readdirSync} from 'fs';
import MarkdownIt from 'markdown-it';
import {basename, dirname, join, relative} from 'path';
import * as vscode from 'vscode';
import {LineCounter, isMap, isScalar, isSeq, parseDocument, stringify} from 'yaml';

import {FRONTMATTER_RE} from '../shared/frontmatter';
import {findYfmRoot, getVscConfig, isFileExcluded, isIncluded, isYfmFile} from '../utils';

export const ORPHAN_DIAGNOSTIC_MESSAGE =
    'File is not referenced in toc.yaml or included via {% include %}';

const REVEAL_TOC_ENTRY_COMMAND = 'diplodoc.orphan.revealTocEntry';
const OPEN_TOC_COMMAND = 'diplodoc.orphan.openToc';
const markdown = new MarkdownIt({html: true});
const yamlOptions = {lineWidth: 0, singleQuote: true};

function findTocInDir(dir: string): string | null {
    try {
        const files = readdirSync(dir);

        if (files.includes('toc.yaml')) {
            return join(dir, 'toc.yaml');
        }

        const alt = files.find((f) => f.startsWith('toc-') && f.endsWith('.yaml'));

        return alt ? join(dir, alt) : null;
    } catch {
        return null;
    }
}

export function findNearestToc(fsPath: string): string | null {
    const yfmRoot = findYfmRoot(fsPath);
    let dir = dirname(fsPath);
    let parent = dirname(dir);

    while (dir !== parent) {
        const toc = findTocInDir(dir);

        if (toc) {
            return toc;
        }

        if (yfmRoot && dir === yfmRoot) {
            break;
        }

        dir = parent;
        parent = dirname(dir);
    }

    return findTocInDir(dir);
}

export function findRootToc(fsPath: string): string | null {
    const yfmRoot = findYfmRoot(fsPath);

    if (!yfmRoot) {
        return null;
    }

    return findTocInDir(yfmRoot);
}

export function computeHref(tocPath: string, orphanPath: string): string {
    const tocDir = dirname(tocPath);

    return relative(tocDir, orphanPath).replace(/\\/g, '/');
}

function getMarkdownTitle(content: string): string {
    const body = content.replace(FRONTMATTER_RE, '');
    const tokens = markdown.parse(body, {});
    const heading = tokens.findIndex(
        (token) => token.type === 'heading_open' && token.tag === 'h1' && token.level === 0,
    );

    if (heading === -1) {
        return '';
    }

    return tokens[heading + 1].content.replace(/\s*\n\s*/g, ' ');
}

async function readTocContent(tocUri: vscode.Uri): Promise<string | null> {
    try {
        const document = await vscode.workspace.openTextDocument(tocUri);

        return document.getText();
    } catch {
        return null;
    }
}

function buildFlowInsertion(
    collection: YAMLMap.Parsed | YAMLSeq.Parsed,
    blankValueOffset: number | undefined,
    content: string,
    item: string,
): {offset: number; text: string} {
    if (isSeq(collection)) {
        const offset = collection.range[1] - 1;
        const last = collection.items.at(-1);
        const trailing = last ? content.slice(last.range[1], offset).replace(/#[^\r\n]*/g, '') : '';
        const separator = last && !trailing.includes(',') ? ', ' : '';

        return {offset, text: separator + item};
    }

    if (blankValueOffset !== undefined) {
        return {offset: blankValueOffset, text: `[${item}]`};
    }

    const separator = collection.items.length ? ', ' : '';

    return {offset: collection.range[0] + 1, text: `items: [${item}]${separator}`};
}

function findBlockInsertion(content: string, offset: number, eol: string) {
    if (!offset || content[offset - 1] === '\n') {
        return {offset, prefix: ''};
    }

    const nextLine = content.indexOf('\n', offset);

    return nextLine === -1 ? {offset, prefix: eol} : {offset: nextLine + 1, prefix: ''};
}

function parseTocItems(content: string, lineCounter: LineCounter) {
    const document = parseDocument(content, {lineCounter});
    const root = document.contents;
    const mapping = isMap(root) ? root : undefined;

    if (document.errors.length || (root && !mapping && !(isScalar(root) && root.source === ''))) {
        return;
    }

    const items = mapping?.items.find(({key}) => isScalar(key) && key.value === 'items')?.value;
    const sequence = isSeq(items) ? items : undefined;
    const blankItems = isScalar(items) && items.source === '' ? items : undefined;

    if (items && !sequence && !blankItems) {
        return;
    }

    return {mapping, sequence, blankItems, documentEnd: document.range[1]};
}

export function buildInsertEdit(
    tocUri: vscode.Uri,
    content: string,
    orphanPath: string,
    name = '',
): {edit: vscode.WorkspaceEdit; nameLine: number} | undefined {
    const lineCounter = new LineCounter();
    const toc = parseTocItems(content, lineCounter);

    if (!toc) {
        return;
    }

    const {mapping, sequence, blankItems, documentEnd} = toc;
    const href = computeHref(tocUri.fsPath, orphanPath);
    const alreadyAdded = sequence?.items.some((item) => {
        const link: unknown = isMap(item) ? item.get('href') : undefined;

        return link === href;
    });

    if (alreadyAdded) {
        return;
    }

    const eol = content.match(/\r?\n/)?.[0] ?? '\n';
    const rootIndent = ' '.repeat(mapping ? lineCounter.linePos(mapping.range[0]).col - 1 : 0);
    const edit = new vscode.WorkspaceEdit();
    const flowCollection = sequence?.flow ? sequence : mapping?.flow && mapping;

    if (flowCollection) {
        const indent = rootIndent + '  ';
        const item = [
            '{',
            `${indent}name: ${JSON.stringify(name)},`,
            `${indent}href: ${JSON.stringify(href)}`,
            `${indent}}`,
        ].join(eol);
        const {offset, text} = buildFlowInsertion(
            flowCollection,
            blankItems?.range[0],
            content,
            item,
        );
        const {line, col} = lineCounter.linePos(offset);

        edit.insert(tocUri, new vscode.Position(line - 1, col - 1), text);

        return {edit, nameLine: line};
    }

    const indent = sequence
        ? ' '.repeat(lineCounter.linePos(sequence.range[0]).col - 1)
        : rootIndent + '  ';
    const entry = stringify([{name, href}], yamlOptions)
        .trimEnd()
        .split('\n')
        .map((line) => indent + line)
        .join(eol);
    const header = sequence || blankItems ? '' : `${rootIndent}items:${eol}`;
    const nodeEnd = sequence?.range[1] ?? blankItems?.range[2] ?? documentEnd;
    const {offset, prefix} = findBlockInsertion(content, nodeEnd, eol);
    const {line, col} = lineCounter.linePos(offset);
    const nameLine = line - 1 + Number(Boolean(prefix)) + Number(Boolean(header));

    edit.insert(tocUri, new vscode.Position(line - 1, col - 1), `${prefix}${header}${entry}${eol}`);

    return {edit, nameLine};
}

interface AddToTocAction extends vscode.CodeAction {
    _tocPath: string;
    _document: vscode.TextDocument;
}

function isAddToTocAction(action: vscode.CodeAction): action is AddToTocAction {
    return '_tocPath' in action;
}

export class OrphanCodeActionProvider
    implements vscode.CodeActionProvider<vscode.CodeAction>, vscode.Disposable
{
    private referencedFiles = new Set<string>();
    private blocksYamlFiles = new Set<string>();
    private registration: vscode.Disposable | undefined;

    private readonly _findNearestToc: (fsPath: string) => string | null;
    private readonly _findRootToc: (fsPath: string) => string | null;
    private readonly _isYfmFile: (fsPath: string) => boolean;

    constructor(
        _findNearestToc: (fsPath: string) => string | null = findNearestToc,
        _findRootToc: (fsPath: string) => string | null = findRootToc,
        _isYfmFile: (fsPath: string) => boolean = isYfmFile,
    ) {
        this._findNearestToc = _findNearestToc;
        this._findRootToc = _findRootToc;
        this._isYfmFile = _isYfmFile;
    }

    activate(context: vscode.ExtensionContext): void {
        this.registration = vscode.languages.registerCodeActionsProvider(
            {language: 'markdown'},
            this,
            {providedCodeActionKinds: [vscode.CodeActionKind.QuickFix]},
        );

        context.subscriptions.push(
            this.registration,
            vscode.commands.registerCommand(OPEN_TOC_COMMAND, async (tocPath: string) => {
                const uri = vscode.Uri.file(tocPath);
                const doc = await vscode.workspace.openTextDocument(uri);

                await vscode.window.showTextDocument(doc);
            }),
            vscode.commands.registerCommand(
                REVEAL_TOC_ENTRY_COMMAND,
                async (tocPath: string, nameLine: number) => {
                    const uri = vscode.Uri.file(tocPath);
                    const doc = await vscode.workspace.openTextDocument(uri);
                    const editor = await vscode.window.showTextDocument(doc);
                    const pos = new vscode.Position(nameLine, 0);

                    editor.selection = new vscode.Selection(pos, pos);
                    editor.revealRange(
                        new vscode.Range(pos, pos),
                        vscode.TextEditorRevealType.InCenter,
                    );
                },
            ),
        );
    }

    update(referenced: Set<string>, blocksYaml: Set<string>): void {
        this.referencedFiles = referenced;
        this.blocksYamlFiles = blocksYaml;
    }

    provideCodeActions(
        document: vscode.TextDocument,
        _range: vscode.Range,
        context: vscode.CodeActionContext,
    ): vscode.CodeAction[] {
        const hasOrphanDiag = context.diagnostics.some(
            (d) => d.source === 'Diplodoc' && d.message === ORPHAN_DIAGNOSTIC_MESSAGE,
        );

        if (!hasOrphanDiag) {
            return [];
        }

        const fsPath = document.uri.fsPath;
        const excludedFiles = getVscConfig<string[]>('excludedFiles', []);

        if (
            isFileExcluded(fsPath, excludedFiles) ||
            isIncluded(fsPath) ||
            !this._isYfmFile(fsPath) ||
            this.referencedFiles.has(fsPath)
        ) {
            return [];
        }

        const nearestToc = this._findNearestToc(fsPath);
        const rootToc = this._findRootToc(fsPath);

        const tocs: Array<{label: string; path: string}> = [];

        if (nearestToc) {
            const label =
                rootToc && nearestToc !== rootToc
                    ? basename(nearestToc)
                    : basename(nearestToc ?? '');

            tocs.push({label, path: nearestToc});
        }

        if (rootToc && rootToc !== nearestToc) {
            tocs.push({label: `${basename(rootToc)} (root)`, path: rootToc});
        }

        const actions: vscode.CodeAction[] = [];

        for (const {label, path} of tocs) {
            const openAction = new vscode.CodeAction(
                `Open ${label}`,
                vscode.CodeActionKind.QuickFix,
            );

            openAction.command = {
                command: OPEN_TOC_COMMAND,
                title: `Open ${label}`,
                arguments: [path],
            };

            const addAction = new vscode.CodeAction(
                `Add to ${label}`,
                vscode.CodeActionKind.QuickFix,
            ) as AddToTocAction;

            addAction._tocPath = path;
            addAction._document = document;

            actions.push(openAction, addAction);
        }

        return actions;
    }

    async resolveCodeAction(action: vscode.CodeAction): Promise<vscode.CodeAction> {
        if (!isAddToTocAction(action)) {
            return action;
        }

        const tocUri = vscode.Uri.file(action._tocPath);
        const content = await readTocContent(tocUri);

        if (content === null) {
            return action;
        }

        const document = action._document;
        const name = getMarkdownTitle(document.getText());
        const insertion = buildInsertEdit(tocUri, content, document.uri.fsPath, name);

        if (!insertion) {
            return action;
        }

        action.edit = insertion.edit;
        action.command = {
            command: REVEAL_TOC_ENTRY_COMMAND,
            title: 'Show in toc.yaml',
            arguments: [action._tocPath, insertion.nameLine],
        };

        return action;
    }

    dispose(): void {
        this.registration?.dispose();
    }
}

export function isOrphanFile(
    fsPath: string,
    referencedFiles: Set<string>,
    excludedFiles: string[],
): boolean {
    if (
        !fsPath.endsWith('.md') ||
        isFileExcluded(fsPath, excludedFiles) ||
        isIncluded(fsPath) ||
        !isYfmFile(fsPath) ||
        referencedFiles.has(fsPath)
    ) {
        return false;
    }

    return true;
}
