import { spawnSync } from 'node:child_process';
import {
    constants,
    copyFileSync,
    cpSync,
    mkdirSync,
    mkdtempSync,
    readdirSync,
    readFileSync,
    renameSync,
    symlinkSync,
    writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { parseDocument } from 'yaml';
import { verifyStarter } from './verify-starter.js';
import { applyThemeBranding } from './theme-branding.js';
import starterAssets from '../src/package/starter-assets/manifest.json' with { type: 'json' };

const [mode, ...args] = process.argv.slice(2);
const { values } = parseArgs({
    args,
    options: {
        language: { type: 'string', default: 'en' },
        bilingual: { type: 'boolean', default: false },
        port: { type: 'string', default: '4322' },
        theme: { type: 'string', default: 'default' },
    },
});
const { language, bilingual, port, theme } = values;
const officialThemes = [
    'default',
    'minimal',
    'immersive',
    'warm',
    'studio',
    'tech',
] as const;
if (!officialThemes.includes(theme as (typeof officialThemes)[number]))
    throw new Error(
        `--theme must be one of ${officialThemes.join(', ')}; received ${theme}.`,
    );
const root = fileURLToPath(new URL('../', import.meta.url));
const templates = join(root, 'starters', 'website');
const previewRoot = join(root, 'artifacts', 'starter');

function prepareStarter(language: 'en' | 'de', bilingual: boolean) {
    const secondary = language === 'de' ? 'en' : 'de';
    const variant = bilingual ? `${language}-${secondary}` : language;
    mkdirSync(previewRoot, { recursive: true });
    const project = mkdtempSync(join(previewRoot, `${variant}-`));

    for (const layer of ['common', language]) {
        const source = join(templates, layer);
        const entries = readdirSync(source, {
            recursive: true,
            withFileTypes: true,
        });
        for (const entry of entries.filter((entry) => entry.isFile())) {
            const file = join(entry.parentPath, entry.name);
            const destination = join(project, relative(source, file));
            mkdirSync(dirname(destination), { recursive: true });
            copyFileSync(file, destination, constants.COPYFILE_EXCL);
        }
    }
    renameSync(join(project, 'gitignore'), join(project, '.gitignore'));
    selectTheme(project, theme);

    const skillPath = '.agents/skills/sproutsite-edit-page/SKILL.md';
    const sharedFiles = [
        [skillPath, skillPath],
        [skillPath, '.claude/skills/sproutsite-edit-page/SKILL.md'],
        [
            '.agents/skills/sproutsite-edit-page/agents/openai.yaml',
            '.agents/skills/sproutsite-edit-page/agents/openai.yaml',
        ],
        ['.codex/config.toml', '.codex/config.toml'],
        ['.mcp.json', '.mcp.json'],
        ['CLAUDE.md', 'CLAUDE.md'],
        ['LICENSE', 'LICENSE-SPROUTSITE'],
    ] as const;
    for (const [source, destination] of sharedFiles) {
        const target = join(project, destination);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(join(root, source), target);
    }

    const assets = join(root, 'src', 'package', 'starter-assets');
    cpSync(
        join(assets, starterAssets.publicDirectory),
        join(project, 'public'),
        {
            recursive: true,
        },
    );
    const name = language === 'de' ? 'Meine Website' : 'My website';
    const tokens = {
        PACKAGE_NAME: language === 'de' ? 'meine-website' : 'my-website',
        SITE_NAME_YAML: JSON.stringify(name),
        LOCALE_JSON: JSON.stringify(language),
    };
    for (const file of [
        'package.json',
        'src/content/site.yaml',
        'src/pages/[...slug].astro',
    ]) {
        const path = join(project, file);
        const source = readFileSync(path, 'utf8');
        writeFileSync(
            path,
            source.replace(/__([A-Z_]+)__/g, (token: string, key: string) => {
                if (!Object.hasOwn(tokens, key))
                    throw new Error(
                        `Unknown starter token ${token} in ${file}.`,
                    );
                return tokens[key as keyof typeof tokens];
            }),
        );
    }

    if (bilingual) {
        const overlay = join(templates, variant);
        const pages = join(project, 'src', 'content', 'pages');
        const secondaryPages = join(
            templates,
            secondary,
            'src',
            'content',
            'pages',
        );
        cpSync(secondaryPages, pages, {
            recursive: true,
            // The German-only starter's unsuffixed page.yaml files duplicate its
            // German metadata; keep the English ones of the primary language.
            filter: (source) =>
                secondary !== 'de' || basename(source) !== 'page.yaml',
        });
        if (language === 'en')
            cpSync(
                join(templates, 'de-en/project/src/content/pages/about'),
                join(pages, 'about'),
                { recursive: true },
            );
        cpSync(join(overlay, 'project'), project, { recursive: true });

        const sitePath = join(project, 'src', 'content', 'site.yaml');
        const site = parseDocument(readFileSync(sitePath, 'utf8'));
        const overrides = parseDocument(
            readFileSync(join(overlay, 'site-overrides.yaml'), 'utf8'),
        );
        for (const path of [
            ['i18n', 'locales'],
            ['header', 'links'],
        ]) {
            const value = overrides.getIn(path, true);
            if (!value)
                throw new Error(
                    `Missing bilingual starter setting: ${path.join('.')}`,
                );
            site.setIn(path, value);
        }
        writeFileSync(sitePath, site.toString());
    }

    // Keep the generated package.json identical to the published starter's.
    // Node resolves the development dependencies from the repository root.
    const modules = join(project, 'node_modules');
    mkdirSync(modules);
    symlinkSync(root, join(modules, 'sproutsite'), 'junction');
    return project;
}

/** Select another official theme through `theme` in the starter's site.yaml. */
function selectTheme(project: string, theme: string) {
    if (theme === 'default') return;
    const path = join(project, 'src', 'content', 'site.yaml');
    const source = readFileSync(path, 'utf8');
    const selected = source.replace(/^theme: default$/m, `theme: ${theme}`);
    if (selected === source)
        throw new Error(`Cannot select the ${theme} theme in ${path}.`);
    writeFileSync(path, selected);
}

function prepareDevConfig(project: string) {
    const devConfig = '.astro/starter.config.ts';
    // Vite serves linked theme assets and the shared CSS entry from their
    // real paths outside the project.
    mkdirSync(join(project, '.astro'));
    writeFileSync(
        join(project, devConfig),
        `import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import starter from '../astro.config';

const config: AstroUserConfig = starter;

export default defineConfig({
    ...config,
    vite: {
        ...config.vite,
        server: {
            ...config.vite?.server,
            fs: {
                ...config.vite?.server?.fs,
                allow: ${JSON.stringify([project, join(root, 'src', 'themes'), join(root, 'src', 'package')])},
            },
        },
    },
});
`,
    );
    return devConfig;
}

const astro = join(root, 'node_modules', 'astro', 'bin', 'astro.mjs');

if (mode === 'test') {
    for (const [language, bilingual, searchEnabled] of [
        ['de', false, true],
        ['de', true, true],
        ['en', false, true],
        ['en', true, true],
        ['en', false, false],
    ] as const) {
        const label = bilingual
            ? `${language} + ${language === 'en' ? 'de' : 'en'}`
            : language;
        let project: string | undefined;
        try {
            project = prepareStarter(language, bilingual);
            if (searchEnabled) {
                const sitePath = join(project, 'src/content/site.yaml');
                const site = parseDocument(readFileSync(sitePath, 'utf8'));
                site.setIn(['search', 'enabled'], true);
                writeFileSync(sitePath, site.toString());
                // A noindex page must be built but left out of the search index.
                const hidden = join(project, 'src/content/pages/thank-you');
                mkdirSync(hidden);
                const suffix = language === 'de' ? '.de' : '';
                writeFileSync(
                    join(hidden, `page${suffix}.yaml`),
                    'title: Thank you\ndescription: A page that search engines and the site search skip.\nnoindex: true\n',
                );
                writeFileSync(
                    join(hidden, `01-thanks${suffix}.md`),
                    '## Thanks\n\nSearchable words that must not appear in the index.\n',
                );
            }
            const result = spawnSync(process.execPath, [astro, 'build'], {
                cwd: project,
                encoding: 'utf8',
            });
            if (result.error) throw result.error;
            if (result.status !== 0) {
                process.stderr.write(result.stdout + result.stderr);
                throw new Error(
                    `Astro build failed (${result.status ?? result.signal}).`,
                );
            }
            verifyStarter(project, language, bilingual, searchEnabled);
            console.log(
                `PASS  ${label} (search ${searchEnabled ? 'on' : 'off'}) — ${relative(root, project)}`,
            );
        } catch (error) {
            process.exitCode = 1;
            const message =
                error instanceof Error ? error.message : String(error);
            console.error(`FAIL  ${label} — ${message}`);
            if (project) console.error(`      ${relative(root, project)}`);
        }
    }
} else {
    if (mode !== 'dev' && mode !== 'build')
        throw new Error('Expected dev, build, or test.');
    if (language !== 'en' && language !== 'de')
        throw new Error('Use --language en or --language de.');

    const project = prepareStarter(language, bilingual);
    // Previews show the Sproutsite symbol in the theme's color, like the
    // theme demos; test:starter keeps checking the neutral template branding.
    await applyThemeBranding(project, theme as (typeof officialThemes)[number]);
    const variant = bilingual
        ? `${language}-${language === 'en' ? 'de' : 'en'}`
        : language;
    console.log(`Starter (${variant}): ${relative(root, project)}`);
    const result = spawnSync(
        process.execPath,
        [
            astro,
            mode,
            ...(mode === 'dev'
                ? [
                      '--config',
                      prepareDevConfig(project),
                      '--ignore-lock',
                      '--port',
                      port,
                  ]
                : []),
        ],
        { cwd: project, stdio: 'inherit' },
    );
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
}
