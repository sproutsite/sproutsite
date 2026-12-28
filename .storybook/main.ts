import type { StorybookConfig } from '@storybook-astro/framework';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import { formProxy } from '../tools/forms/proxy.js';
import { serviceKeysVariable } from '../src/lib/sproutsite/service-keys.js';

// Storybook shows components only: the Google Maps story renders its
// placeholder when .env has no key instead of stopping the build.
process.env[serviceKeysVariable] = 'optional';

const config = {
    viteFinal(config, { configType }) {
        if (configType === 'DEVELOPMENT') {
            config.plugins ??= [];
            config.plugins.push({
                name: 'sproutsite/storybook-form-proxy',
                configureServer(server) {
                    server.middlewares.use(formProxy(loadSiteConfig(), true));
                },
            });
        }
        return config;
    },
    stories: ['../stories/**/*.stories.ts'],
    addons: ['@storybook/addon-docs'],
    framework: {
        name: '@storybook-astro/framework',
        options: {},
    },
} satisfies StorybookConfig;

export default config;
