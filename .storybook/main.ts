import type { StorybookConfig } from '@storybook-astro/framework';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import { showcaseFormProxy } from '../tools/forms/proxy.js';

const config = {
    viteFinal(config, { configType }) {
        if (configType === 'DEVELOPMENT') {
            config.plugins ??= [];
            config.plugins.push({
                name: 'sproutsite/storybook-form-proxy',
                configureServer(server) {
                    server.middlewares.use(
                        showcaseFormProxy(loadSiteConfig(), true),
                    );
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
