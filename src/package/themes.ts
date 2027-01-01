/// <reference path="./theme-env.d.ts" />
import { readFileSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { parse } from 'yaml';
import { fileURLToPath } from 'node:url';
import type { ThemeComponentProps } from './theme-types.js';
import { baseComponents, baseTheme } from './base-theme.js';
import { officialThemeNames } from '../lib/sproutsite/site-config.js';

/** Palettes of the official themes; `none` opts out of the palette mapping. */
export const themePalettes = [
    'default',
    'minimal',
    'immersive',
    'warm',
    'studio',
    'tech',
    'none',
] as const;
export type ThemePalette = (typeof themePalettes)[number];
export type {
    ThemeProps,
    ThemeComponentProps,
    ThemeLayoutProps,
    DocumentProps,
} from './theme-types.js';

export type ThemeComponents = Partial<Record<keyof ThemeComponentProps, URL>>;

/** A local, statically imported theme. Astro compiles its selected files normally. */
export interface SproutsiteTheme {
    name: string;
    extends?: SproutsiteTheme;
    styles?: readonly URL[];
    components?: ThemeComponents;
    /**
     * Palette whose defaults site.yaml colors are checked against, or `none`
     * to opt out of the palette mapping for independent CSS.
     */
    colors?: ThemePalette;
}

/**
 * The Sproutsite look. `components` lists the shared markup so independent
 * themes can reuse it explicitly with `...defaultTheme.components`.
 */
export const defaultTheme = {
    name: 'default',
    extends: baseTheme,
    styles: [new URL('../themes/default/styles/theme.css', import.meta.url)],
    components: baseComponents,
} satisfies SproutsiteTheme;

/** Light, reduced design with system fonts, flat components and more white space. */
export const minimalTheme = {
    name: 'minimal',
    extends: baseTheme,
    styles: [new URL('../themes/minimal/styles/theme.css', import.meta.url)],
    colors: 'minimal',
    components: baseComponents,
} satisfies SproutsiteTheme;

/** Image-led design with tall heroes, bold display type and rounded image cards. */
export const immersiveTheme = {
    name: 'immersive',
    extends: baseTheme,
    styles: [new URL('../themes/immersive/styles/theme.css', import.meta.url)],
    colors: 'immersive',
    components: baseComponents,
} satisfies SproutsiteTheme;

/** Crafts and local businesses: brick red, olive and cream, rounded Nunito headings and larger buttons. */
export const warmTheme = {
    name: 'warm',
    extends: baseTheme,
    styles: [new URL('../themes/warm/styles/theme.css', import.meta.url)],
    colors: 'warm',
    components: baseComponents,
} satisfies SproutsiteTheme;

/** Architecture, agencies and creative work: near black on white, one vermilion accent, very large type, lines instead of boxes. */
export const studioTheme = {
    name: 'studio',
    extends: baseTheme,
    styles: [new URL('../themes/studio/styles/theme.css', import.meta.url)],
    colors: 'studio',
    components: baseComponents,
} satisfies SproutsiteTheme;

/** Software, SaaS and open source: the only dark theme, violet and cyan on near black, a line-grid hero and monospace figures. */
export const techTheme = {
    name: 'tech',
    extends: baseTheme,
    styles: [new URL('../themes/tech/styles/theme.css', import.meta.url)],
    colors: 'tech',
    components: baseComponents,
} satisfies SproutsiteTheme;

export { officialThemeNames };
export type OfficialThemeName = (typeof officialThemeNames)[number];

const officialThemes: Record<OfficialThemeName, SproutsiteTheme> = {
    default: defaultTheme,
    minimal: minimalTheme,
    immersive: immersiveTheme,
    warm: warmTheme,
    studio: studioTheme,
    tech: techTheme,
};

/**
 * Placeholder for the official theme named by `theme` in
 * src/content/site.yaml; Default when the field is omitted. Use it as
 * `extends: siteTheme` so the website keeps its own components and styles
 * while site.yaml chooses the look.
 */
export const siteTheme: SproutsiteTheme = { name: 'site' };

/**
 * Components an independent theme may leave out. Sproutsite then uses the
 * base version through the package `imports`, without styles, and the build
 * warns. Slots added in a patch release belong here, so updating never breaks
 * a theme that was complete before; they may become required only with the
 * next minor release (major from 1.0.0), documented as a breaking change.
 */
const optionalThemeComponents = [
    'SelectPanels',
    'SelectPanel',
    'SelectPanelVariant',
    'VideoEmbed',
    'EmbedConsent',
    'ColorSwatch',
    'ContactCard',
    'OpeningTime',
    'CallToAction',
    'LogoStrip',
    'LogoStripItem',
] as const;
type OptionalThemeComponent = (typeof optionalThemeComponents)[number];
const isOptionalThemeComponent = (
    name: string,
): name is OptionalThemeComponent =>
    (optionalThemeComponents as readonly string[]).includes(name);
// Each theme is resolved more than once per build; warn only once.
const reportedMissing = new Set<string>();

export interface ResolvedTheme {
    name: string;
    /** Whether the chain contains siteTheme, i.e. site.yaml chooses the look. */
    usesSiteTheme: boolean;
    colors: ThemePalette;
    styles: string[];
    components: Record<
        Exclude<keyof ThemeComponentProps, OptionalThemeComponent>,
        string
    > &
        Partial<Record<OptionalThemeComponent, string>>;
}

function file(path: unknown, extension: string, context: string): string {
    if (
        !(path instanceof URL) ||
        path.protocol !== 'file:' ||
        path.search ||
        path.hash
    )
        throw new Error(
            context + ': expected a local file URL without query or fragment.',
        );
    const absolute = fileURLToPath(path);
    if (extname(absolute) !== extension)
        throw new Error(context + ': expected a ' + extension + ' file.');
    try {
        if (!statSync(absolute).isFile()) throw new Error('not a file');
    } catch {
        throw new Error(
            context +
                ': file does not exist or is not a regular file: ' +
                absolute,
        );
    }
    return absolute.replaceAll('\\', '/');
}

/**
 * Resolve one inheritance chain; no default fallbacks for independent themes.
 * `siteTheme` resolves to the official theme named by `site` (Default when
 * omitted).
 */
export function resolveTheme(
    theme: SproutsiteTheme = defaultTheme,
    site?: OfficialThemeName,
): ResolvedTheme {
    const chain: SproutsiteTheme[] = [];
    const visited = new Set<SproutsiteTheme>();
    let usesSiteTheme = false;
    let current: SproutsiteTheme | undefined = theme;
    while (current !== undefined) {
        if (current === siteTheme) {
            usesSiteTheme = true;
            current = officialThemes[site ?? 'default'];
        }
        if (!current || typeof current !== 'object' || Array.isArray(current))
            throw new Error('Sproutsite theme must be an object.');
        if (visited.has(current))
            throw new Error('Circular Sproutsite theme inheritance.');
        if (chain.length >= 32)
            throw new Error('Sproutsite theme inheritance exceeds 32 levels.');
        for (const key of Object.keys(current))
            if (
                !['name', 'extends', 'styles', 'components', 'colors'].includes(
                    key,
                )
            )
                throw new Error('Unknown theme option: ' + key);
        if (
            typeof current.name !== 'string' ||
            !/^[a-z][a-z0-9-]*$/.test(current.name)
        )
            throw new Error(
                'Theme name must use lowercase letters, digits and hyphens.',
            );
        visited.add(current);
        chain.unshift(current);
        current = current.extends;
    }
    const components: Partial<Record<keyof ThemeComponentProps, string>> = {};
    const styles: string[] = [];
    let colors: ResolvedTheme['colors'] = 'none';
    for (const layer of chain) {
        if (layer.colors !== undefined) {
            if (!themePalettes.includes(layer.colors))
                throw new Error(
                    'Theme ' +
                        layer.name +
                        '.colors must be ' +
                        themePalettes.join(', ') +
                        '.',
                );
            colors = layer.colors;
        }
        if (layer.styles !== undefined) {
            if (!Array.isArray(layer.styles))
                throw new Error('Theme styles must be an array.');
            for (const path of layer.styles)
                styles.push(
                    file(path, '.css', 'Theme ' + layer.name + '.styles'),
                );
        }
        if (layer.components !== undefined) {
            if (
                !layer.components ||
                typeof layer.components !== 'object' ||
                Array.isArray(layer.components)
            )
                throw new Error('Theme components must be an object.');
            for (const [name, path] of Object.entries(layer.components)) {
                if (!Object.hasOwn(baseComponents, name))
                    throw new Error('Unknown theme component: ' + name);
                const key = name as keyof ThemeComponentProps;
                components[key] = file(
                    path,
                    '.astro',
                    'Theme ' + layer.name + '.components.' + name,
                );
            }
        }
    }
    const missingOptional: string[] = [];
    for (const name of Object.keys(
        baseComponents,
    ) as (keyof ThemeComponentProps)[]) {
        if (components[name]) continue;
        if (isOptionalThemeComponent(name)) {
            missingOptional.push(name);
            continue;
        }
        throw new Error(
            'Theme ' +
                theme.name +
                ' is missing component ' +
                name +
                '. Provide it or extend a complete theme.',
        );
    }
    const report = theme.name + ':' + missingOptional.join(',');
    if (missingOptional.length && !reportedMissing.has(report)) {
        reportedMissing.add(report);
        console.warn(
            'Theme ' +
                theme.name +
                ' does not provide ' +
                missingOptional.join(', ') +
                '. Sproutsite uses the base version without styles; add your own to style ' +
                (missingOptional.length === 1 ? 'it' : 'them') +
                '.',
        );
    }
    return {
        name: chain.at(-1)?.name ?? theme.name,
        usesSiteTheme,
        colors,
        styles,
        components: components as ResolvedTheme['components'],
    };
}

/**
 * The theme is resolved once at startup. Tell the person to restart the dev
 * server when `theme` in site.yaml changes; other site.yaml edits reload as usual.
 */
export function siteThemeWatchPlugin() {
    const path = resolve('src/content/site.yaml');
    const read = (): unknown => {
        try {
            return (
                parse(readFileSync(path, 'utf8')) as { theme?: unknown } | null
            )?.theme;
        } catch {
            return undefined; // The content validation reports invalid YAML.
        }
    };
    const initial = read();
    return {
        name: 'sproutsite/site-theme-watch',
        configureServer(server: {
            watcher: {
                on(event: 'change', listener: (file: string) => void): unknown;
            };
            config: { logger: { warn(message: string): void } };
        }) {
            server.watcher.on('change', (file) => {
                if (resolve(file) !== path) return;
                const current = read();
                if (current !== initial)
                    server.config.logger.warn(
                        `theme in src/content/site.yaml changed to ${String(current ?? 'default')}. Restart npm run dev to apply it.`,
                    );
            });
        },
    };
}

export function themeAliases(theme: ResolvedTheme) {
    return Object.entries(theme.components).map(([name, path]) => ({
        find: '#sproutsite/' + name.toLowerCase(),
        replacement: path,
    }));
}

/** Select the palette mapper once; evaluate current site data on every render. */
export function themeDataPlugin(colors: ResolvedTheme['colors']) {
    const id = 'virtual:sproutsite/theme';
    const path = fileURLToPath(
        new URL('../themes/base/colors.ts', import.meta.url),
    ).replaceAll('\\', '/');
    return {
        name: 'sproutsite/theme-data',
        resolveId(source: string) {
            if (source === id) return '\0' + id;
        },
        load(source: string) {
            if (source === '\0' + id)
                return colors === 'none'
                    ? 'export function paletteStyles() { return {}; }'
                    : 'import { colorStyles } from ' +
                          JSON.stringify(path) +
                          ';\nexport function paletteStyles(colors, source) { return colorStyles(colors, source, ' +
                          JSON.stringify(colors) +
                          '); }';
        },
    };
}
