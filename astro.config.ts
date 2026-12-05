import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { defineConfig } from 'astro/config';
import { createSproutsiteConfig } from 'sproutsite/config';
import theme from './src/themes/website/theme';
import { siteSearch } from './starters/minimal/common/src/search/integration';
import { loadSiteConfig } from './src/lib/sproutsite/site-config';
import { formProxy } from './tools/forms/proxy';

const site = loadSiteConfig();
const envFile = new URL('./.env', import.meta.url);
const localEnv = existsSync(envFile)
    ? parseEnv(readFileSync(envFile, 'utf8'))
    : {};
const statisticsMode =
    process.env.SPROUTSITE_STATISTICS_ENABLED ??
    localEnv.SPROUTSITE_STATISTICS_ENABLED;
if (statisticsMode && statisticsMode !== 'true' && statisticsMode !== 'false')
    throw new Error('SPROUTSITE_STATISTICS_ENABLED must be true or false.');
const matomoEntry = './src/site-scripts/consent/matomo.ts';
const statisticsEnabled = statisticsMode
    ? statisticsMode === 'true'
    : existsSync(new URL(matomoEntry, import.meta.url));
if (existsSync(new URL('./src/site-scripts/matomo.ts', import.meta.url)))
    throw new Error(
        'Move the local Matomo script to src/site-scripts/consent/matomo.ts and make it a statistics consent adapter before building the demo.',
    );
const config = createSproutsiteConfig({
    theme,
    styles: ['./src/styles/custom.css'],
    statisticsConsent: statisticsEnabled
        ? {
              revision: 1,
              description: {
                  en: 'With your permission, Matomo uses cookies to measure page views, searches, and clicks on downloads and external links.',
                  de: 'Mit deiner Zustimmung nutzt Matomo Cookies, um Seitenaufrufe, Suchanfragen und Klicks auf Downloads und externe Links zu erfassen.',
              },
              privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
              services: [{ id: 'matomo', name: 'Matomo', entry: matomoEntry }],
          }
        : undefined,
});

export default defineConfig({
    ...config,
    vite: {
        ...config.vite,
        resolve: {
            ...config.vite.resolve,
            alias: [
                ...config.vite.resolve.alias,
                // The starter's package.json defines a separate npm package scope.
                {
                    find: 'sproutsite/components',
                    replacement: fileURLToPath(
                        new URL('./src/package/components.ts', import.meta.url),
                    ),
                },
                {
                    find: 'sproutsite/default-components',
                    replacement: fileURLToPath(
                        new URL(
                            './src/package/default-components.ts',
                            import.meta.url,
                        ),
                    ),
                },
            ],
        },
        build: {
            // Serve browser modules as files for the website's CSP.
            assetsInlineLimit: (path) =>
                path.endsWith('.js') ? false : undefined,
        },
    },
    integrations: [
        ...config.integrations,
        {
            name: 'sproutsite/showcase-form-proxy',
            hooks: {
                'astro:server:setup': ({ server }) => {
                    server.middlewares.use(formProxy(site, true, true));
                },
            },
        },
        ...(site.search?.enabled ? [siteSearch()] : []),
    ],
});
