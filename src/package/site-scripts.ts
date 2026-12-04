import type { AstroIntegration } from 'astro';
import { readdirSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const siteScriptsIntegration: AstroIntegration = {
    name: 'sproutsite/site-scripts',
    hooks: {
        'astro:config:setup': ({ command, config, injectScript }) => {
            if (command !== 'build') return;

            const directory = fileURLToPath(
                new URL('site-scripts/', config.srcDir),
            );
            let entries;
            try {
                entries = readdirSync(directory, { withFileTypes: true });
            } catch (error) {
                if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
                throw error;
            }

            const imports = entries
                .filter(
                    (entry) =>
                        entry.isFile() &&
                        entry.name.endsWith('.ts') &&
                        !entry.name.endsWith('.d.ts'),
                )
                .map((entry) => entry.name)
                .sort()
                .map((name) => {
                    const path = resolve(directory, name).split(sep).join('/');
                    return `import ${JSON.stringify(path)};`;
                });
            if (imports.length > 0) injectScript('page', imports.join('\n'));
        },
    },
};
