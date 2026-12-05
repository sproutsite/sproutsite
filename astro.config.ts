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

function readStatisticsSwitch(
    name:
        | 'SPROUTSITE_STATISTICS_ENABLED'
        | 'SPROUTSITE_STATISTICS_PREVIEW_IN_DEV',
) {
    const value = process.env[name] ?? localEnv[name];
    if (!value) return undefined;
    if (value !== 'true' && value !== 'false')
        throw new Error(`${name} must be true or false.`);
    return value === 'true';
}

const matomoEntry = './src/site-scripts/consent/matomo.ts';
const statisticsEnabled =
    readStatisticsSwitch('SPROUTSITE_STATISTICS_ENABLED') ??
    existsSync(new URL(matomoEntry, import.meta.url));
const statisticsPreview =
    readStatisticsSwitch('SPROUTSITE_STATISTICS_PREVIEW_IN_DEV') ??
    statisticsEnabled;
if (existsSync(new URL('./src/site-scripts/matomo.ts', import.meta.url)))
    throw new Error(
        'Move the local Matomo script to src/site-scripts/consent/matomo.ts and make it a statistics consent adapter before building the demo.',
    );
const config = createSproutsiteConfig({
    theme,
    styles: ['./src/styles/custom.css'],
    statisticsConsent:
        statisticsEnabled || statisticsPreview
            ? {
                  revision: 1,
                  enabledInBuild: statisticsEnabled,
                  previewInDev: statisticsPreview,
                  description: {
                      en: 'Help us improve Sproutsite. With your permission, Matomo uses cookies to collect usage statistics.',
                      de: 'Hilf uns, Sproutsite zu verbessern. Mit deiner Zustimmung erfasst Matomo Nutzungsstatistiken mithilfe von Cookies.',
                  },
                  privacyPolicy: {
                      en: '/privacy-policy/',
                      de: '/datenschutz/',
                  },
                  services: [
                      { id: 'matomo', name: 'Matomo', entry: matomoEntry },
                  ],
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
