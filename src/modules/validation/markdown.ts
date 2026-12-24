import type {PluginMessage, ValidationMessage, YfmLintError} from './types';
import type {MarkdownIt} from 'markdown-it';
import type {TextDocument} from 'vscode';

import * as vscode from 'vscode';
import * as path from 'path';
import {readFileSync} from 'fs';
import {yfmlint} from '@diplodoc/yfmlint';
import {IncludeCycleError} from '@diplodoc/transform/document';
import defaultPlugins from '@diplodoc/transform/lib/plugins';
import changelogPlugin from '@diplodoc/transform/lib/plugins/changelog';
import checkboxPlugin from '@diplodoc/transform/lib/plugins/checkbox';
import {transform as cutPlugin} from '@diplodoc/cut-extension';
import filePlugin from '@diplodoc/transform/lib/plugins/file';
import imagesPlugin from '@diplodoc/transform/lib/plugins/images';
import includesPlugin from '@diplodoc/transform/lib/plugins/includes';
import linksPlugin from '@diplodoc/transform/lib/plugins/links';

import {isIncluded} from '../utils';
import {FRONTMATTER_RE} from '../shared/frontmatter';
import {getYaMakeDests} from '../shared/ya-make';

import {
    buildLintConfig,
    findConfig,
    hasExplicitAnchor,
    isTermDefinition,
    parseMissingAnchor,
    toDiagnostics,
} from './utils';
import {validateLiquidConditions} from './liquid-conditions';
import {createOpenApiLinkSkipper} from './openapi';
import {presetImagesPlugin} from './preset-images';
import {isYaMakeProvidedLink} from './ya-make';

function liquidConditionDiagnostics(content: string): vscode.Diagnostic[] {
    return validateLiquidConditions(content).map((error) => {
        const range = new vscode.Range(error.line, error.column, error.line, error.endColumn);
        const diagnostic = new vscode.Diagnostic(
            range,
            error.message,
            vscode.DiagnosticSeverity.Error,
        );

        diagnostic.source = 'Diplodoc';
        diagnostic.code = 'liquid-condition';

        return diagnostic;
    });
}

function isUnknownCodeDirective(error: ValidationMessage): boolean {
    return (
        'ruleNames' in error &&
        error.ruleNames?.includes('YFM020') === true &&
        typeof error.errorDetail === 'string' &&
        /^Unknown or invalid directive '\{% code(?:\s|%})/.test(error.errorDetail)
    );
}

function isResolvedConditionalAnchor(error: ValidationMessage): boolean {
    if (!('message' in error) || typeof error.message !== 'string') {
        return false;
    }

    const parsed = parseMissingAnchor(error.message);

    if (!parsed) {
        return false;
    }

    const targetPath = parsed.link
        ? path.resolve(path.dirname(parsed.source), parsed.link)
        : parsed.source;

    try {
        return hasExplicitAnchor(readFileSync(targetPath, 'utf8'), parsed.anchor);
    } catch {
        return false;
    }
}

const allPlugins = [
    ...defaultPlugins,
    changelogPlugin,
    checkboxPlugin,
    cutPlugin({bundle: false, directiveSyntax: 'disabled'}),
    filePlugin,
    imagesPlugin,
    includesPlugin,
    linksPlugin,
];

function collectTransformMessages(filePath: string) {
    const messages: PluginMessage[] = [];
    let sourcePath = filePath;
    let pendingFile: {path: string; messageCount: number} | undefined;

    function prepareReferencedFile(path: string) {
        pendingFile = {path, messageCount: messages.length};

        return {};
    }

    function trackSource(md: MarkdownIt) {
        const parse = md.parse.bind(md);

        md.parse = (markdown, env) => {
            const previousSource = sourcePath;
            const parseSource: unknown = env?.path;

            if (pendingFile && pendingFile.path === parseSource) {
                messages.length = pendingFile.messageCount;
            }

            pendingFile = undefined;

            if (typeof parseSource === 'string' && parseSource) {
                sourcePath = parseSource;
            }

            const messageCount = messages.length;

            try {
                return parse(markdown, env);
            } catch (error) {
                if (!(error instanceof IncludeCycleError)) {
                    throw error;
                }

                messages.length = messageCount;
                capture('error', error.message);

                return [];
            } finally {
                sourcePath = previousSource;
            }
        };
    }

    function capture(level: PluginMessage['level'], message: string) {
        if (sourcePath === filePath || path.relative(filePath, sourcePath) === '') {
            messages.push({level, message});
        }
    }

    return {
        messages,
        prepareReferencedFile,
        trackSource,
        log: {
            error: (message: string) => capture('error', message),
            warn: (message: string) => capture('warn', message),
            info: (message: string) => capture('info', message),
        },
    };
}

export async function validateMarkdown(
    document: TextDocument,
    vscLintRules: Record<string, unknown> = {},
) {
    const content = document.getText();
    const filePath = document.fileName;
    const root = path.dirname(filePath);
    const transform = collectTransformMessages(filePath);
    const yfmConfig = findConfig(root, '.yfm');
    const yfmlintConfig = findConfig(root, '.yfmlint');
    const allowHtml = yfmConfig?.allowHtml ?? yfmConfig?.allowHTML ?? false;
    const isFileIncluded = isIncluded(filePath);
    const needSkipLinkFn = createOpenApiLinkSkipper(filePath);

    const lintConfig = buildLintConfig(
        yfmlintConfig,
        Boolean(allowHtml),
        isFileIncluded,
        vscLintRules,
    );

    const lintErrors = await yfmlint(content, filePath, {
        plugins: [
            transform.trackSource,
            ...allPlugins,
            presetImagesPlugin(filePath, yfmConfig ?? undefined),
        ],
        pluginOptions: {
            path: filePath,
            root,
            extractTitle: true,
            deprecationWarnings: false,
            inheritVars: false,
            getVarsPerFile: transform.prepareReferencedFile,
            needSkipLinkFn,
            svgInline: {enabled: false},
            log: transform.log,
        },
        frontMatter: FRONTMATTER_RE,
        lintConfig,
    });

    const yaMakeDests = getYaMakeDests(root);
    const errors = [...(lintErrors || []), ...transform.messages].filter(
        (error) =>
            !isUnknownCodeDirective(error) &&
            !isTermDefinition(error, content) &&
            !isResolvedConditionalAnchor(error) &&
            (error as YfmLintError).level !== 'disabled' &&
            !isYaMakeProvidedLink(error, yaMakeDests),
    );

    return [...toDiagnostics(errors, document), ...liquidConditionDiagnostics(content)];
}
