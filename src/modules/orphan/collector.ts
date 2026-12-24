import * as vscode from 'vscode';

import {hasBlocks, isExternalUrl, isPageYamlCandidate, isToc} from '../../utils';
import {
    getExcludePattern,
    getVscConfig,
    isExcludedFromYamlSearch,
    isFileExcluded,
    isIncluded,
    isYfmFile,
} from '../utils';

import {HREF_RE, INCLUDE_INLINE_PATH_RE, INCLUDE_PATH_RE, MD_INCLUDE_RE} from './constants';

function stripFragment(value: string): string {
    const idx = value.indexOf('#');

    return idx === -1 ? value : value.slice(0, idx);
}

async function readFileText(uri: vscode.Uri): Promise<string | null> {
    try {
        const bytes = await vscode.workspace.fs.readFile(uri);

        return Buffer.from(bytes).toString('utf-8');
    } catch {
        return null;
    }
}

async function collectFromToc(
    tocUri: vscode.Uri,
    referenced: Set<string>,
    visitedTocs: Set<string>,
): Promise<void> {
    const key = tocUri.fsPath;

    if (visitedTocs.has(key)) {
        return;
    }

    visitedTocs.add(key);

    const text = await readFileText(tocUri);

    if (!text) {
        return;
    }

    const tocDir = vscode.Uri.joinPath(tocUri, '..');
    const lines = text.split('\n');

    for (const line of lines) {
        const hrefMatch = HREF_RE.exec(line);

        if (hrefMatch) {
            const value = stripFragment(hrefMatch[1]);

            if (!isExternalUrl(value)) {
                const resolved = vscode.Uri.joinPath(tocDir, value);

                referenced.add(resolved.fsPath);
            }

            continue;
        }

        const pathMatch = INCLUDE_PATH_RE.exec(line) ?? INCLUDE_INLINE_PATH_RE.exec(line);

        if (pathMatch && !isExternalUrl(pathMatch[1])) {
            const includedTocUri = vscode.Uri.joinPath(tocDir, pathMatch[1]);

            await collectFromToc(includedTocUri, referenced, visitedTocs);
        }
    }
}

async function collectFromMdIncludes(
    mdUri: vscode.Uri,
    referenced: Set<string>,
    visitedMd: Set<string>,
): Promise<void> {
    const key = mdUri.fsPath;

    if (visitedMd.has(key)) {
        return;
    }

    visitedMd.add(key);

    const text = await readFileText(mdUri);

    if (!text) {
        return;
    }

    const mdDir = vscode.Uri.joinPath(mdUri, '..');
    let match;

    MD_INCLUDE_RE.lastIndex = 0;

    while ((match = MD_INCLUDE_RE.exec(text))) {
        const value = stripFragment(match[1]);

        if (isExternalUrl(value)) {
            continue;
        }

        const resolved = vscode.Uri.joinPath(mdDir, value);

        if (!referenced.has(resolved.fsPath)) {
            referenced.add(resolved.fsPath);

            await collectFromMdIncludes(resolved, referenced, visitedMd);
        }
    }
}

export async function collectReferencedFiles(
    visitedTocs = new Set<string>(),
): Promise<Set<string>> {
    const referenced = new Set<string>();
    const tocUris = await vscode.workspace.findFiles(
        '**/{toc.yaml,toc-*.yaml}',
        getExcludePattern(),
    );

    for (const tocUri of tocUris) {
        await collectFromToc(tocUri, referenced, visitedTocs);
    }

    const visitedMd = new Set<string>();
    const mdFiles = [...referenced].filter((f) => f.endsWith('.md'));

    for (const mdPath of mdFiles) {
        await collectFromMdIncludes(vscode.Uri.file(mdPath), referenced, visitedMd);
    }

    return referenced;
}

const concurrency = 16;
const waiting: Array<() => void> = [];
let available = concurrency;

export function isOrphanCandidate(uri: vscode.Uri, referenced: Set<string>): boolean {
    const path = uri.fsPath;
    const markdown = path.endsWith('.md');
    if (referenced.has(path) || isIncluded(path)) {
        return false;
    }

    if (
        !markdown &&
        (uri.scheme !== 'file' ||
            !isPageYamlCandidate(path) ||
            !vscode.workspace.getWorkspaceFolder(uri))
    ) {
        return false;
    }

    return (
        !isFileExcluded(path, getVscConfig<string[]>('excludedFiles', [])) &&
        isYfmFile(path) &&
        (markdown || !isExcludedFromYamlSearch(uri))
    );
}

export async function readBlocksYaml(
    uri: vscode.Uri,
    token?: vscode.CancellationToken,
): Promise<boolean> {
    if (available) {
        available--;
    } else {
        await new Promise<void>((resolve) => waiting.push(resolve));
    }

    try {
        const text = token?.isCancellationRequested ? null : await readFileText(uri);

        return text !== null && !token?.isCancellationRequested && hasBlocks(text);
    } finally {
        const next = waiting.shift();
        if (next) {
            next();
        } else {
            available++;
        }
    }
}

export async function collectBlocksYamlFiles(
    token?: vscode.CancellationToken,
): Promise<vscode.Uri[]> {
    const files = await vscode.workspace.findFiles(
        '**/*.yaml',
        getExcludePattern(),
        undefined,
        token,
    );
    const pending = files.values();
    const result: vscode.Uri[] = [];

    async function worker() {
        for (const uri of pending) {
            if (token?.isCancellationRequested) {
                return;
            }

            if (
                isPageYamlCandidate(uri.fsPath) &&
                !isToc(uri.fsPath) &&
                (await readBlocksYaml(uri, token))
            ) {
                result.push(uri);
            }
        }
    }

    await Promise.all(Array.from({length: concurrency}, worker));

    return result;
}
