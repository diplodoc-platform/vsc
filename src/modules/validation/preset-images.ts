import type {MarkdownIt, Token} from 'markdown-it';

import substitute from '@diplodoc/transform/lib/liquid/substitutions';
import {filterTokens, getSrcTokenAttr, isExternalHref} from '@diplodoc/transform/lib/utils';
import {isFileExists, resolveRelativePath} from '@diplodoc/transform/lib/utilsFS';

import {findPresetsFiles, parsePresetsFile} from '../liquid/resolver';

const SUBSTITUTION_RE = /(?<!not_var)\{\{[.\w |(),-]+\}\}/;

type ProjectConfig = {
    varsPreset?: string;
    vars?: Record<string, unknown>;
    template?: false | {enabled?: boolean; features?: {substitutions?: boolean}};
};

function loadVariables(file: string, config: ProjectConfig): Record<string, unknown> {
    const scopes = findPresetsFiles(file)
        .reverse()
        .flatMap((path) => {
            const presets = parsePresetsFile(path);

            return [presets?.default, presets?.[config.varsPreset || 'default']];
        });

    return Object.assign(Object.create(null), ...scopes, config.vars);
}

function resolveImagePath(
    src: string,
    file: string,
    variables: Record<string, unknown>,
    allowExternal: boolean,
): string | undefined {
    let resolved: unknown;

    try {
        resolved = substitute(src, variables);
    } catch {
        return undefined;
    }

    if (typeof resolved !== 'string' || !resolved || SUBSTITUTION_RE.test(resolved)) {
        return undefined;
    }

    if (isExternalHref(resolved)) {
        return allowExternal ? resolved : undefined;
    }

    return isFileExists(resolveRelativePath(file, resolved)) ? resolved : undefined;
}

export function presetImagesPlugin(filePath: string, config: ProjectConfig = {}) {
    const variablesByFile = new Map<string, Record<string, unknown>>();

    function resolveAttribute(
        md: MarkdownIt,
        file: string,
        image: Token,
        attr: string,
        value: string | number | null,
    ) {
        if (typeof value !== 'string' || !SUBSTITUTION_RE.test(value)) {
            return;
        }

        let variables = variablesByFile.get(file);

        if (!variables) {
            variables = loadVariables(file, config);
            variablesByFile.set(file, variables);
        }

        const resolved = resolveImagePath(value, file, variables, attr === 'src');

        if (resolved && md.validateLink(resolved)) {
            image.attrSet(attr, attr === 'src' ? md.normalizeLink(resolved) : resolved);
        }
    }

    return (md: MarkdownIt) => {
        const {template} = config;

        if (
            template === false ||
            template?.enabled === false ||
            template?.features?.substitutions === false
        ) {
            return;
        }

        md.core.ruler.before('images', 'diplodoc_preset_images', (state) => {
            const file = (typeof state.env.path === 'string' && state.env.path) || filePath;

            filterTokens(state.tokens, 'inline', (inline, {commented}) => {
                if (commented || !inline.children) {
                    return;
                }

                filterTokens(inline.children, 'image', (image, info) => {
                    if (info.commented) {
                        return;
                    }

                    resolveAttribute(md, file, image, 'src', getSrcTokenAttr(image));
                    resolveAttribute(md, file, image, 'gallery-src', image.attrGet('gallery-src'));
                    resolveAttribute(
                        md,
                        file,
                        image,
                        'data-gallery-src',
                        image.attrGet('data-gallery-src'),
                    );
                });
            });
        });
    };
}
