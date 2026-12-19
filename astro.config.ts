import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { createSproutsiteConfig } from 'sproutsite/config';
import theme from './src/themes/website/theme';
import { siteSearch } from './starters/website/common/src/search/integration';
import { loadSiteConfig } from './src/lib/sproutsite/site-config';
import { formProxy } from './tools/forms/proxy';

const site = loadSiteConfig();
// Statistics are configured in src/content/site.yaml; this demo keeps its
// Matomo values in the uncommitted src/content/site.local.yaml and
// site.de.local.yaml.
const config = createSproutsiteConfig({
    theme,
    styles: ['./src/styles/custom.css'],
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
