import mdx from '@astrojs/mdx';
import expressiveCode from 'astro-expressive-code';
import { existsSync, renameSync, rmdirSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import sitemap from '@astrojs/sitemap';
import {
    rehypeHeadingIds,
    unified,
    type ShikiConfig,
} from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import tsx from '@shikijs/langs/tsx';
import { rehypeUniqueHeadingIds } from '../lib/sproutsite/rehype-ids.js';
import { rehypeContentTables } from '../lib/sproutsite/rehype-tables.js';
import { rehypeExternalLinks } from '../lib/sproutsite/rehype-links.js';
import { remarkContentLinks } from '../lib/sproutsite/remark-links.js';
import { loadSiteConfig } from '../lib/sproutsite/site-config.js';
import {
    remarkValidateContentMdx,
    validateSproutsiteContent,
} from '../lib/sproutsite/validation.js';
import {
    contentComponentPrefix,
    loadContentComponents,
} from '../lib/sproutsite/content-components.js';
import {
    createSitemapExclusions,
    createSitemapMetadata,
} from '../lib/sproutsite/sitemap.js';
import { validateBrandingImages } from '../lib/sproutsite/branding.js';
import { validatePublicBackgroundImage } from '../lib/sproutsite/hero-background.js';
import { colorStyles } from '../themes/base/colors.js';
import { codeBlockOptions } from './code-blocks.js';
import { createStylesPlugin } from './styles.js';
import { redirectIntegration } from './redirects.js';
import {
    legalPlaceholdersIntegration,
    resolveLegalPlaceholders,
    type LegalPlaceholders,
} from './legal-placeholders.js';
import { siteScriptsIntegration } from './site-scripts.js';
import {
    siteStatisticsConsent,
    statisticsConsentIntegration,
    type StatisticsConsentOptions,
} from './statistics-consent.js';
import {
    resolveTheme,
    siteTheme,
    siteThemeWatchPlugin,
    themeAliases,
    themeDataPlugin,
    type SproutsiteTheme,
} from './themes.js';
import {
    resolveComponentAliases,
    type ComponentOverrides,
} from './component-overrides.js';

export interface SproutsiteConfigOptions {
    /** Select a local complete or inherited theme; omission uses default. */
    theme?: SproutsiteTheme;
    /** Project-relative CSS files, loaded after the selected theme in list order. */
    styles?: readonly string[];
    /** Optional website-owned Header/Footer Astro components. */
    components?: ComponentOverrides;
    /**
     * Deprecated: configure `statistics` in src/content/site.yaml instead.
     * Still accepted with a build warning; a future minor release removes it.
     */
    statisticsConsent?: StatisticsConsentOptions;
    /**
     * How builds treat incomplete LegalIdentity and PrivacyInfrastructure
     * details in .env: `error` (default) stops the build, `warn` publishes
     * marked example data and lists the affected pages.
     */
    legalPlaceholders?: LegalPlaceholders;
}

/** Returns the Astro shared Astro configuration and selected presentation theme. */
export function createSproutsiteConfig(options: SproutsiteConfigOptions = {}) {
    const site = loadSiteConfig();
    const theme = resolveTheme(options.theme ?? siteTheme, site.theme);
    if (site.theme !== undefined && !theme.usesSiteTheme)
        throw new Error(
            `src/content/site.yaml sets theme: ${site.theme}, but the theme passed to createSproutsiteConfig() does not use siteTheme. Set extends: siteTheme in your theme, or remove theme from site.yaml.`,
        );
    const stylesPlugin = createStylesPlugin(
        options.styles,
        process.cwd(),
        theme.styles,
    );
    const legalPlaceholders = resolveLegalPlaceholders(
        options.legalPlaceholders,
    );
    const contentComponents = loadContentComponents();
    const componentAliases = [
        ...resolveComponentAliases(options.components),
        ...themeAliases(theme),
        ...[...contentComponents].map(([name, replacement]) => ({
            find: new RegExp(`^${contentComponentPrefix}${name}$`),
            replacement,
        })),
    ];
    validateSproutsiteContent(undefined, contentComponents);
    if (theme.colors !== 'none') {
        for (const locale of site.i18n.locales)
            colorStyles(
                loadSiteConfig(locale).colors,
                `src/content/site.yaml / site.${locale}.yaml`,
                theme.colors,
            );
    }
    const siteStatistics = siteStatisticsConsent(
        [
            site.i18n.defaultLocale,
            ...site.i18n.locales.filter(
                (locale) => locale !== site.i18n.defaultLocale,
            ),
        ].map((locale) => loadSiteConfig(locale)),
    );
    if (options.statisticsConsent && siteStatistics)
        throw new Error(
            'Statistics are configured twice: remove statisticsConsent from createSproutsiteConfig() in astro.config.ts and keep statistics in src/content/site.yaml.',
        );
    if (options.statisticsConsent)
        console.warn(
            'Sproutsite: statisticsConsent in astro.config.ts is deprecated and will be removed in a future minor release. Move it to a statistics block in src/content/site.yaml with the same revision, privacyPolicy, description and services; for a service with entry, name the file src/site-scripts/consent/<id>.ts and leave out entry. See https://sproutsite.dev/documentation/getting-started/your-website/cookie-banner/',
        );
    let sitemapMetadata: ReturnType<typeof createSitemapMetadata> | undefined;
    let sitemapExclusions: Set<string> | undefined;

    return {
        site: site.url,
        base: site.base,
        i18n: {
            locales: site.i18n.locales,
            defaultLocale: site.i18n.defaultLocale,
            routing: { prefixDefaultLocale: false },
        },
        integrations: [
            // Expressive Code must precede MDX so code blocks in .mdx sections
            // receive the copy button, frames and optional word wrapping.
            expressiveCode(codeBlockOptions),
            mdx(),
            siteScriptsIntegration,
            siteStatistics
                ? statisticsConsentIntegration(
                      siteStatistics,
                      'statistics in src/content/site.yaml',
                  )
                : statisticsConsentIntegration(
                      options.statisticsConsent,
                      'statisticsConsent in astro.config.ts',
                  ),
            legalPlaceholdersIntegration(legalPlaceholders),
            sitemap({
                namespaces: {
                    news: false,
                    image: false,
                    video: false,
                    xhtml: true,
                },
                serialize: (item) => {
                    sitemapMetadata ??= createSitemapMetadata();
                    const metadata = sitemapMetadata.get(item.url);
                    if (!metadata)
                        throw new Error(
                            `Missing sitemap metadata for ${item.url}`,
                        );
                    return { ...item, ...metadata };
                },
                filter: (page) => {
                    sitemapExclusions ??= createSitemapExclusions();
                    return (
                        !sitemapExclusions.has(page) &&
                        !/\/(?:404|500)(?:-[a-z]{2})?(?:\.html|\/)?$/.test(
                            new URL(page).pathname,
                        )
                    );
                },
            }),
            {
                name: 'sproutsite/default-routes',
                hooks: {
                    'astro:config:setup': async ({ injectRoute }) => {
                        for (const locale of site.i18n.locales) {
                            const localizedSite =
                                locale === site.i18n.defaultLocale
                                    ? site
                                    : loadSiteConfig(locale);
                            await validatePublicBackgroundImage(
                                localizedSite.hero['background-image'],
                            );
                            await validatePublicBackgroundImage(
                                localizedSite.footer['background-image'],
                                undefined,
                                'footer.background-image',
                            );
                            await validateBrandingImages(
                                localizedSite.branding,
                            );
                        }
                        injectRoute({
                            pattern: '/404',
                            entrypoint: new URL('./404.astro', import.meta.url),
                            prerender: true,
                        });
                        injectRoute({
                            pattern: '/500',
                            entrypoint: new URL('./500.astro', import.meta.url),
                            prerender: true,
                        });
                        for (const locale of site.i18n.locales.filter(
                            (locale) => locale !== site.i18n.defaultLocale,
                        )) {
                            for (const status of [404, 500]) {
                                injectRoute({
                                    pattern: `/${locale}/${status}`,
                                    entrypoint: new URL(
                                        `./${status}.astro`,
                                        import.meta.url,
                                    ),
                                    prerender: true,
                                });
                            }
                        }
                        injectRoute({
                            pattern: '/site.webmanifest',
                            entrypoint: new URL(
                                './manifest.ts',
                                import.meta.url,
                            ),
                            prerender: true,
                        });
                        injectRoute({
                            pattern: '/[...locale]/blog/rss.xml',
                            entrypoint: new URL('./rss.ts', import.meta.url),
                            prerender: true,
                        });
                    },
                    'astro:build:done': ({ dir }) => {
                        // Keep Astro's XML generation; publish one file when no
                        // splitting is needed, otherwise retain its required chunks.
                        const sitemapIndex = new URL('sitemap-index.xml', dir);
                        const publicSitemap = new URL('sitemap.xml', dir);
                        if (existsSync(new URL('sitemap-1.xml', dir))) {
                            renameSync(sitemapIndex, publicSitemap);
                        } else {
                            renameSync(
                                new URL('sitemap-0.xml', dir),
                                publicSitemap,
                            );
                            unlinkSync(sitemapIndex);
                        }
                        // Astro owns error-page rendering. Flatten localized output
                        // for web servers that select their error documents by locale.
                        for (const locale of site.i18n.locales.filter(
                            (locale) => locale !== site.i18n.defaultLocale,
                        )) {
                            for (const status of [404, 500]) {
                                const flat = new URL(
                                    `${locale}/${status}.html`,
                                    dir,
                                );
                                const nested = new URL(
                                    `${locale}/${status}/index.html`,
                                    dir,
                                );
                                const source = existsSync(flat) ? flat : nested;
                                renameSync(
                                    source,
                                    new URL(`${status}-${locale}.html`, dir),
                                );
                                if (source === nested)
                                    rmdirSync(
                                        fileURLToPath(
                                            new URL(
                                                `${locale}/${status}/`,
                                                dir,
                                            ),
                                        ),
                                    );
                            }
                        }
                    },
                },
            } satisfies AstroIntegration,
            redirectIntegration(site.base),
        ],
        vite: {
            plugins: [
                stylesPlugin,
                themeDataPlugin(theme.colors),
                ...(theme.usesSiteTheme ? [siteThemeWatchPlugin()] : []),
                tailwindcss(),
            ],
            resolve: { alias: componentAliases },
        },
        markdown: {
            // Expressive Code renders code blocks and reuses these languages.
            shikiConfig: {
                // MDX embeds TSX lazily; preload it to highlight imports and JSX.
                langs: tsx,
            } satisfies ShikiConfig,
            processor: unified({
                remarkPlugins: [
                    [remarkValidateContentMdx, contentComponents],
                    [remarkContentLinks, site],
                ],
                rehypePlugins: [
                    rehypeHeadingIds,
                    rehypeUniqueHeadingIds,
                    rehypeContentTables,
                    [
                        rehypeExternalLinks,
                        {
                            url: site.url,
                            externalNewTab:
                                site.links?.external?.newTab ?? true,
                        },
                    ],
                ],
            }),
        },
    };
}
