import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { defineConfig } from 'astro/config';
import { createSproutsiteConfig } from 'sproutsite/config';
import type { StatisticsConsentOptions } from 'sproutsite';
import { z } from 'zod';
import theme from './src/themes/website/theme';
import { siteSearch } from './starters/website/common/src/search/integration';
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
    process.env.STATISTICS_ENABLED ??
    process.env.SPROUTSITE_STATISTICS_ENABLED ??
    localEnv.STATISTICS_ENABLED ??
    localEnv.SPROUTSITE_STATISTICS_ENABLED;
if (
    statisticsSwitch &&
    statisticsSwitch !== 'true' &&
    statisticsSwitch !== 'false'
)
    throw new Error('STATISTICS_ENABLED must be true or false.');

const servicesPath = './src/site-scripts/consent/services.json';
const servicesFile = new URL(servicesPath, import.meta.url);
let localStatisticsConfig: unknown = [];
if (statisticsSwitch !== 'false' && existsSync(servicesFile)) {
    try {
        localStatisticsConfig = JSON.parse(readFileSync(servicesFile, 'utf8'));
    } catch (cause) {
        throw new Error(
            `Could not read the statistics service list at ${servicesPath}.`,
            { cause },
        );
    }
}
const parsedStatisticsConfig = z
    .strictObject({
        services: z.array(z.unknown()),
        description: z.unknown().optional(),
    })
    .safeParse(
        Array.isArray(localStatisticsConfig)
            ? { services: localStatisticsConfig }
            : localStatisticsConfig,
    );
if (!parsedStatisticsConfig.success)
    throw new Error(
        `${servicesPath} must contain a service array or an object with services and an optional description.`,
        { cause: parsedStatisticsConfig.error },
    );

// Sproutsite validates the individual entries and description.
const { services, description } = parsedStatisticsConfig.data as Pick<
    StatisticsConsentOptions,
    'services' | 'description'
>;
if (statisticsSwitch === 'true' && services.length === 0)
    throw new Error(
        `STATISTICS_ENABLED=true requires at least one entry in ${servicesPath}.`,
    );

const config = createSproutsiteConfig({
    theme,
    styles: ['./src/styles/custom.css'],
    statisticsConsent: services.length
        ? {
              revision: 1,
              description,
              privacyPolicy: {
                  en: '/privacy-policy/',
                  de: '/datenschutz/',
              },
              services,
          }
        : undefined,
});

// Each theme selected with SPROUTSITE_THEME (also by `npm run preview:themes`)
// keeps its own Astro and Vite caches, so switching themes does not
// invalidate the caches of the others.
const themeCache = process.env.SPROUTSITE_THEME
    ? `-${process.env.SPROUTSITE_THEME}`
    : '';

export default defineConfig({
    ...config,
    cacheDir: `./node_modules/.astro${themeCache}/`,
    vite: {
        ...config.vite,
        cacheDir: `./node_modules/.vite${themeCache}/`,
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
