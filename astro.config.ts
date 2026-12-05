import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { defineConfig } from 'astro/config';
import { createSproutsiteConfig } from 'sproutsite/config';
import type { StatisticsConsentOptions } from 'sproutsite';
import theme from './src/themes/website/theme';
import { siteSearch } from './starters/minimal/common/src/search/integration';
import { loadSiteConfig } from './src/lib/sproutsite/site-config';
import { formProxy } from './tools/forms/proxy';

const site = loadSiteConfig();
const envFile = new URL('./.env', import.meta.url);
const localEnv = existsSync(envFile)
    ? parseEnv(readFileSync(envFile, 'utf8'))
    : {};

// Site scripts in the top-level directory run without the consent adapter.
if (existsSync(new URL('./src/site-scripts/matomo.ts', import.meta.url)))
    throw new Error(
        'Move the legacy Matomo script to src/site-scripts/consent/ and register it in the local service list as a statistics consent adapter.',
    );

const statisticsSwitch =
    process.env.SPROUTSITE_STATISTICS_ENABLED ??
    localEnv.SPROUTSITE_STATISTICS_ENABLED;
if (
    statisticsSwitch &&
    statisticsSwitch !== 'true' &&
    statisticsSwitch !== 'false'
)
    throw new Error('SPROUTSITE_STATISTICS_ENABLED must be true or false.');

const servicesPath = './src/site-scripts/consent/services.json';
const servicesFile = new URL(servicesPath, import.meta.url);
let serviceList: unknown = [];
if (statisticsSwitch !== 'false' && existsSync(servicesFile)) {
    try {
        serviceList = JSON.parse(readFileSync(servicesFile, 'utf8'));
    } catch (cause) {
        throw new Error(
            `Could not read the statistics service list at ${servicesPath}.`,
            { cause },
        );
    }
}
if (!Array.isArray(serviceList))
    throw new Error(
        `${servicesPath} must contain an array of statisticsConsent.services entries.`,
    );

// Sproutsite validates the entries using the statisticsConsent schema.
const services = serviceList as StatisticsConsentOptions['services'];
if (statisticsSwitch === 'true' && services.length === 0)
    throw new Error(
        `SPROUTSITE_STATISTICS_ENABLED=true requires at least one entry in ${servicesPath}.`,
    );

const config = createSproutsiteConfig({
    theme,
    styles: ['./src/styles/custom.css'],
    statisticsConsent: services.length
        ? {
              revision: 1,
              description: {
                  en: 'Help us improve Sproutsite. With your permission, the listed services collect usage statistics and may set cookies.',
                  de: 'Hilf uns, Sproutsite zu verbessern. Mit deiner Zustimmung erfassen die genannten Dienste Nutzungsstatistiken und können Cookies setzen.',
              },
              privacyPolicy: {
                  en: '/privacy-policy/',
                  de: '/datenschutz/',
              },
              services,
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
