import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync} from 'fs';
import {tmpdir} from 'os';
import {join} from 'path';
import {dump} from 'js-yaml';

import {validateMarkdown} from './markdown';

function createDocument(text: string, fileName = join(__dirname, '../../../tests/mocks/notes.md')) {
    const lines = text.split('\n');

    return {
        fileName,
        getText: () => text,
        lineCount: lines.length,
        lineAt: (line: number) => ({text: lines[line] ?? ''}),
    };
}

describe('validateMarkdown', () => {
    describe('plugin diagnostics in referenced Markdown', () => {
        let root: string;

        beforeEach(() => {
            root = mkdtempSync(join(realpathSync(tmpdir()), 'diplodoc references-'));
        });

        afterEach(() => {
            rmSync(root, {recursive: true, force: true});
        });

        it.each([
            {
                reference: '[{#T}](target.md)',
                markup: '{% note invalid %}\n\nText.\n\n{% endnote %}',
                message: 'Diplodoc: Incorrect syntax for notes',
            },
            {
                reference: '{% include [Target](target.md) %}',
                markup: '{% note tip %}\n\nText.',
                message: 'Diplodoc: Note must be closed',
            },
            {
                reference: '{% include [Target](target.md) %}',
                markup: '![Missing image](target-missing.png)',
                message: 'Diplodoc: Asset not found: target-missing.png',
            },
            {
                reference: '[{#T}](target.md)',
                markup: '[Broken link](target-missing.md)',
                message: 'Diplodoc: Link is unreachable: target-missing.md',
            },
            {
                reference: '[{#T}](target.md)',
                markup: '{% changelog %}\n\nText.',
                message: 'Diplodoc: Changelog close tag',
            },
        ])(
            'reports $message in its source file when referenced by $reference',
            async ({reference, markup, message}) => {
                const target = join(root, 'target.md');
                const targetText = `# Target\n\n${markup}\n`;
                writeFileSync(target, targetText);

                const text = [
                    '# Source',
                    'Some overview.',
                    '',
                    '{% note tip "" %}',
                    '',
                    'Advice.',
                    '',
                    '{% endnote %}',
                    '',
                    reference,
                    '',
                    '[Broken local link](source-missing.md)',
                    '',
                ].join('\n');
                const sourceDiagnostics = await validateMarkdown(
                    createDocument(text, join(root, 'source.md')) as never,
                );
                const targetDiagnostics = await validateMarkdown(
                    createDocument(targetText, target) as never,
                );

                expect(
                    sourceDiagnostics.filter((diagnostic) =>
                        diagnostic.message.startsWith(message),
                    ),
                ).toEqual([]);
                expect(
                    sourceDiagnostics
                        .filter(({message}) =>
                            message.startsWith('Diplodoc: Link is unreachable: source-missing.md'),
                        )
                        .map(({range}) => range.start.line),
                ).toEqual([11]);
                expect(
                    targetDiagnostics
                        .filter((diagnostic) => diagnostic.message.startsWith(message))
                        .map((diagnostic) => diagnostic.range.start.line),
                ).toEqual([2]);
            },
        );

        it.each(['source.md', 'target.md'])(
            'keeps local diagnostics when an include cycle returns to %s',
            async (backlink) => {
                const source = join(root, 'source.md');
                const text = '# Source\n\n{% include [Target](target.md) %}\n\n[Bad](missing.md)\n';
                writeFileSync(source, text);
                writeFileSync(join(root, 'target.md'), `{% include [Back](${backlink}) %}\n`);

                const diagnostics = await validateMarkdown(createDocument(text, source) as never);

                expect(diagnostics.map(({range}) => range.start.line).sort()).toEqual(
                    backlink === 'source.md' ? [2, 4] : [4],
                );
            },
        );

        it('keeps the warning about a missing title on the referencing link', async () => {
            writeFileSync(
                join(root, 'target.md'),
                '{% if false %}\n\n# Hidden\n\n{% endif %}\n\n{{missing}}\n',
            );

            const text = '# Source\n\n[{#T}](target.md)\n';
            const diagnostics = await validateMarkdown(
                createDocument(text, join(root, 'source.md')) as never,
            );

            expect(diagnostics).toHaveLength(1);
            expect(
                diagnostics
                    .filter(({message}) =>
                        message.startsWith('Diplodoc: Title not found: target.md'),
                    )
                    .map(({range}) => range.start.line),
            ).toEqual([2]);
        });
    });

    describe('generated OpenAPI overview links', () => {
        let root: string;

        beforeEach(() => {
            root = mkdtempSync(join(tmpdir(), 'diplodoc-openapi-'));
            mkdirSync(join(root, 'ru'));
            mkdirSync(join(root, '_openapi'));
            writeFileSync(join(root, '.yfm'), 'allowHtml: true\n');
            writeFileSync(join(root, '_openapi/overview.md'), '# API overview\n');
            writeFileSync(
                join(root, '_openapi/books.yaml'),
                dump({
                    openapi: '3.0.3',
                    info: {title: 'Library API', version: '1.0.0'},
                    paths: {
                        '/books': {
                            get: {operationId: 'getBook', responses: {'200': {description: 'OK'}}},
                        },
                    },
                }),
            );
        });

        afterEach(() => {
            rmSync(root, {recursive: true, force: true});
        });

        it.each([
            {hidden: false, missingSpec: false, path: '', overviewError: false},
            {hidden: true, missingSpec: false, path: '', overviewError: true},
            {hidden: false, missingSpec: true, path: '', overviewError: true},
            {hidden: false, missingSpec: false, path: 'overview.md', overviewError: false},
            {hidden: false, missingSpec: false, path: 'missing.md', overviewError: true},
        ])('validates the overview with %j', async ({hidden, missingSpec, path, overviewError}) => {
            writeFileSync(
                join(root, 'ru/toc.yaml'),
                dump({
                    items: [
                        {
                            include: {
                                path: 'features/openapi',
                                mode: 'link',
                                includers: [
                                    {
                                        name: 'openapi',
                                        input: missingSpec
                                            ? '_openapi/missing.yaml'
                                            : '_openapi/books.yaml',
                                        tags: {__root__: {hidden, path}},
                                    },
                                ],
                            },
                        },
                    ],
                }),
            );

            const links = [
                'features/openapi/index.md',
                'features/openapi/getBook.md',
                'features/openapi/indx.md',
                'features/openapi/unknown/index.md',
                'features/other/index.md',
            ];
            const diagnostics = await validateMarkdown(
                createDocument(
                    '# Features\n\n' +
                        links.map((href) => `[Example](${href})`).join('\n\n') +
                        '\n',
                    join(root, 'ru/features.md'),
                ) as never,
            );
            const unreachable = diagnostics.filter(({message}) =>
                message.includes('Link is unreachable:'),
            );

            expect(unreachable.map(({range}) => range.start.line)).toEqual([
                ...(overviewError ? [2] : []),
                ...(missingSpec ? [4] : []),
                6,
                8,
                10,
            ]);
        });
    });

    it.each([
        ['suffix in a valid link', '[ok](pre-a.md)\n\n[broken](a.md)', [[2, 9, 13]]],
        [
            'plain text before repeated links',
            'a.md [a](<a.md>) [b](a.md)',
            [
                [0, 10, 14],
                [0, 21, 25],
            ],
        ],
        [
            'mixed reference and inline links',
            '[ref][a]\n\n[a]: a.md\n\n[inline](a.md)',
            [
                [2, 5, 9],
                [4, 9, 13],
            ],
        ],
    ] as const)('locates broken link destinations with %s', async (_, content, ranges) => {
        const root = mkdtempSync(join(tmpdir(), 'diplodoc-markdown-links-'));

        try {
            writeFileSync(join(root, 'pre-a.md'), '# Target\n');

            const diagnostics = await validateMarkdown(
                createDocument(content, join(root, 'page.md')) as never,
            );
            const unreachable = diagnostics.filter(({message}) =>
                message.includes('Link is unreachable: a.md'),
            );

            expect(
                unreachable.map(({range}) => [
                    range.start.line,
                    range.start.character,
                    range.end.character,
                ]),
            ).toEqual(ranges);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('ignores frontmatter for markdownlint rules', async () => {
        const diagnostics = await validateMarkdown(
            createDocument(
                [
                    '---',
                    'interface:',
                    '  toc: true',
                    '  search: true',
                    '  feedback: false',
                    '---',
                ].join('\n'),
            ) as never,
        );

        expect(diagnostics.some((diagnostic) => diagnostic.code === 'MD041')).toBe(false);
        expect(diagnostics.some((diagnostic) => diagnostic.code === 'MD022')).toBe(false);
    });

    it('does not report MD032 for lists inside term definitions', async () => {
        const diagnostics = await validateMarkdown(
            createDocument(
                [
                    '# Index',
                    '',
                    '[*term1]: Определение _термина_ может **включать** базовую разметку',
                    '* списки;',
                    '* ссылки;',
                    '* картинки и т.д.',
                    '',
                    '[*term2]: Определение термина или сокращения.',
                ].join('\n'),
            ) as never,
        );

        expect(diagnostics.some((diagnostic) => diagnostic.code === 'MD032')).toBe(false);
    });

    it('reports missing svg assets inside tables', async () => {
        const diagnostics = await validateMarkdown(
            createDocument(
                ['#|', '|| x | ![Есть](_assets/icons/tick-outline-md.svg) ||', '|#', ''].join('\n'),
            ) as never,
        );

        expect(
            diagnostics.some((diagnostic) => diagnostic.message.includes('tick-outline-md.svg')),
        ).toBe(true);
    });

    it('does not report existing assets', async () => {
        const diagnostics = await validateMarkdown(
            createDocument('![ok](./_assets/4.png)\n') as never,
        );

        expect(
            diagnostics.some((diagnostic) => diagnostic.message.includes('Asset not found')),
        ).toBe(false);
    });

    it('validates both preset and literal asset paths', async () => {
        const root = mkdtempSync(join(tmpdir(), 'diplodoc-markdown-assets-'));

        try {
            mkdirSync(join(root, '_assets'));
            writeFileSync(join(root, '.yfm'), '{}\n');
            writeFileSync(
                join(root, 'presets.yaml'),
                dump({
                    default: {
                        'bandits-icon': '_assets/bandits.svg',
                        'missing-icon': '_assets/missing.svg',
                        'remote-icon': 'https://example.com/icon.svg',
                        icons: {name: 'bandits'},
                    },
                }),
            );
            writeFileSync(
                join(root, '_assets/bandits.svg'),
                '<svg xmlns="http://www.w3.org/2000/svg"/>',
            );
            writeFileSync(join(root, '_assets/7.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>');

            const file = join(root, 'index.md');
            const content = [
                '# Icons',
                '',
                '![]({{bandits-icon}} =32x)',
                '',
                '![Inline](_assets/{{icons.name}}.svg){inline=true}',
                '',
                '![Spaced](<_assets/{{ icons.name }}.svg>)',
                '',
                '![Filtered](<_assets/{{ icons.name | length }}.svg>)',
                '',
                '![Remote]({{remote-icon}})',
                '',
                '![Undefined]({{undefined-icon}})',
                '',
                '![Missing preset asset]({{missing-icon}})',
                '',
                '![Literal](_assets/bandits.svg)',
                '',
                '![Missing](_assets/missing.svg){inline=true}',
                '',
                '![Unpaired braces](_assets/{{missing.svg)',
                '',
                '![Escaped variable](_assets/not_var{{missing}}.svg)',
                '',
                '[Broken link](missing.md)',
                '',
            ].join('\n');

            const diagnostics = await validateMarkdown(createDocument(content, file) as never);
            const assetErrors = diagnostics
                .map(({message}) => message)
                .filter((message) =>
                    /^Diplodoc: (?:Asset not found:|SVG .* not found$)/.test(message),
                );

            expect(assetErrors).toEqual([
                `Diplodoc: Asset not found: {{undefined-icon}} in ${file}`,
                `Diplodoc: Asset not found: {{missing-icon}} in ${file}`,
                `Diplodoc: SVG /_assets/missing.svg from ${file} not found`,
                `Diplodoc: Asset not found: _assets/missing.svg in ${file}`,
                `Diplodoc: Asset not found: _assets/{{missing.svg in ${file}`,
                `Diplodoc: Asset not found: _assets/not_var{{missing}}.svg in ${file}`,
            ]);
            expect(
                diagnostics.some(({message}) =>
                    message.includes('Link is unreachable: missing.md'),
                ),
            ).toBe(true);

            rmSync(join(root, 'presets.yaml'));

            const withoutPresets = await validateMarkdown(createDocument(content, file) as never);

            expect(withoutPresets.map(({message}) => message)).toContain(
                `Diplodoc: Asset not found: {{bandits-icon}} in ${file}`,
            );
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('checks the selected preset before falling back to the default in each directory', async () => {
        const root = mkdtempSync(join(tmpdir(), 'diplodoc-markdown-presets-'));

        try {
            const nested = join(root, 'nested');
            mkdirSync(nested);
            writeFileSync(join(root, '.yfm'), 'varsPreset: public\n');
            writeFileSync(join(root, 'ok.png'), 'image');
            writeFileSync(
                join(root, 'presets.yaml'),
                dump({
                    default: {'selected-icon': '../missing.png'},
                    public: {'selected-icon': '../ok.png', 'overridden-icon': '../ok.png'},
                }),
            );
            writeFileSync(
                join(nested, 'presets.yaml'),
                'default:\n  overridden-icon: ../missing.png\n',
            );

            const file = join(nested, 'index.md');
            const content =
                '# Icons\n\n![Selected]({{selected-icon}})\n\n![Overridden]({{overridden-icon}})\n';
            const errors = await validateMarkdown(createDocument(content, file) as never);

            expect(
                errors
                    .filter(({message}) => message.includes('Asset not found'))
                    .map(({message}) => message),
            ).toEqual([`Diplodoc: Asset not found: {{overridden-icon}} in ${file}`]);
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });

    it('places duplicate missing-asset diagnostics on each occurrence', async () => {
        const row = '|| ![a](_assets/miss.svg) | ![b](_assets/miss.svg) ||';
        const diagnostics = await validateMarkdown(
            createDocument(['#|', row, '|#', ''].join('\n')) as never,
        );

        const assetDiagnostics = diagnostics.filter((diagnostic) =>
            diagnostic.message.includes('_assets/miss.svg'),
        );

        const first = row.indexOf('_assets/miss.svg');
        const second = row.indexOf('_assets/miss.svg', first + 1);

        expect(assetDiagnostics).toHaveLength(2);
        expect(assetDiagnostics[0].range.start.line).toBe(1);
        expect(assetDiagnostics[0].range.start.character).toBe(first);
        expect(assetDiagnostics[1].range.start.line).toBe(1);
        expect(assetDiagnostics[1].range.start.character).toBe(second);
    });
});
