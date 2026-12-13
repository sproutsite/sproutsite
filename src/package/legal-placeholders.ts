import type { AstroIntegration } from 'astro';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legalPlaceholdersVariable } from '../lib/sproutsite/legal-placeholders.js';

/**
 * How builds treat incomplete legal details in .env:
 * `error` stops the build, `warn` publishes marked example data and warns.
 */
export type LegalPlaceholders = 'error' | 'warn';

const marker = 'data-sproutsite-placeholder=';

export function resolveLegalPlaceholders(value: unknown): LegalPlaceholders {
    if (value === undefined) return 'error';
    if (value === 'error' || value === 'warn') return value;
    throw new Error(
        `createSproutsiteConfig(): legalPlaceholders must be "error" or "warn", received ${JSON.stringify(value)}.`,
    );
}

/** Lists built pages that still show example legal details, as site paths. */
export function findPlaceholderPages(dir: string): string[] {
    const pages: string[] = [];
    const visit = (folder: string) => {
        for (const entry of readdirSync(folder, { withFileTypes: true })) {
            const path = join(folder, entry.name);
            if (entry.isDirectory()) visit(path);
            else if (
                entry.name.endsWith('.html') &&
                readFileSync(path, 'utf8').includes(marker)
            )
                pages.push(
                    '/' +
                        relative(dir, path)
                            .split(sep)
                            .join('/')
                            .replace(/(?:^|(?<=\/))index\.html$/, ''),
                );
        }
    };
    visit(dir);
    return pages.sort();
}

/** Passes the setting to the legal components and reports example data after builds. */
export function legalPlaceholdersIntegration(
    mode: LegalPlaceholders,
): AstroIntegration {
    return {
        name: 'sproutsite/legal-placeholders',
        hooks: {
            'astro:config:setup': () => {
                // Components render server-side in this process during dev
                // and build, so they read the setting from here.
                process.env[legalPlaceholdersVariable] = mode;
            },
            'astro:build:done': ({ dir, logger }) => {
                if (mode !== 'warn') return;
                const pages = findPlaceholderPages(fileURLToPath(dir));
                if (pages.length > 0)
                    logger.warn(
                        `Example legal details are published on ${pages.join(', ')}. Enter your details in .env (see .env.dist) and build again before publishing.`,
                    );
            },
        },
    };
}
