import type { AstroIntegration } from 'astro';
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import type { Locale } from '../lib/sproutsite/locales.js';

const policyPath = z.string().regex(/^\/(?:[a-z0-9-]+\/)+$/);
const description = z.string().trim().min(1);
const consentSchema = z.strictObject({
    revision: z.number().int().positive(),
    description: z
        .union([
            description,
            z.strictObject({ en: description, de: description }),
        ])
        .optional(),
    privacyPolicy: z.union([
        policyPath,
        z.strictObject({ en: policyPath, de: policyPath }),
    ]),
    services: z
        .array(
            z.strictObject({
                id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
                name: z.string().trim().min(1),
                entry: z
                    .string()
                    .regex(
                        /^\.\/src\/site-scripts\/consent\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/,
                    ),
            }),
        )
        .min(1),
});

export type StatisticsConsentOptions = z.input<typeof consentSchema>;

export interface StatisticsConsentAdapter {
    start(signal: AbortSignal): void | Promise<void>;
    stop(): void;
}

export interface StatisticsConsentSettings {
    revision: number;
    description?: string | Record<Locale, string>;
    privacyPolicy: string | Record<Locale, string>;
    services: {
        id: string;
        name: string;
        load(): Promise<{ default: StatisticsConsentAdapter }>;
    }[];
}

const virtualId = 'virtual:sproutsite/statistics-consent';
const client = fileURLToPath(
    new URL('./statistics-consent-browser.ts', import.meta.url),
)
    .split(sep)
    .join('/');

export function statisticsConsentIntegration(
    options: StatisticsConsentOptions | undefined,
): AstroIntegration {
    const settings =
        options === undefined ? undefined : consentSchema.parse(options);
    return {
        name: 'sproutsite/statistics-consent',
        hooks: {
            'astro:config:setup': ({
                command,
                config,
                injectScript,
                updateConfig,
            }) => {
                let source = 'export const statisticsConsent = undefined;';
                if (command === 'build' && settings) {
                    const root = realpathSync(fileURLToPath(config.root));
                    const adapterDirectory = resolve(
                        root,
                        'src/site-scripts/consent',
                    );
                    const ids = new Set<string>();
                    const entries = new Set<string>();
                    const services = settings.services.map(
                        ({ id, name, entry }) => {
                            if (ids.has(id))
                                throw new Error(
                                    `Duplicate statisticsConsent service ID: ${id}`,
                                );
                            ids.add(id);
                            const path = resolve(root, entry);
                            let physicalPath: string;
                            try {
                                physicalPath = realpathSync(path);
                                if (!statSync(physicalPath).isFile())
                                    throw new Error();
                            } catch {
                                throw new Error(
                                    `statisticsConsent service ${id} requires a local TypeScript adapter: ${entry}`,
                                );
                            }
                            // Keep adapters out of the automatically executed entry directory.
                            const within = relative(
                                adapterDirectory,
                                physicalPath,
                            );
                            if (within.startsWith('..') || isAbsolute(within))
                                throw new Error(
                                    `statisticsConsent service ${id} adapter must stay in src/site-scripts/consent/: ${entry}`,
                                );
                            if (entries.has(physicalPath))
                                throw new Error(
                                    `Duplicate statisticsConsent adapter: ${entry}`,
                                );
                            entries.add(physicalPath);
                            return `{ id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, load: () => import(${JSON.stringify(physicalPath.split(sep).join('/'))}) }`;
                        },
                    );
                    source = `export const statisticsConsent = {
                        revision: ${settings.revision},
                        description: ${JSON.stringify(settings.description)},
                        privacyPolicy: ${JSON.stringify(settings.privacyPolicy)},
                        services: [${services.join(',')}]
                    };`;
                    injectScript('page', `import ${JSON.stringify(client)};`);
                }

                updateConfig({
                    vite: {
                        plugins: [
                            {
                                name: 'sproutsite/statistics-consent',
                                resolveId: (id) =>
                                    id === virtualId
                                        ? `\0${virtualId}`
                                        : undefined,
                                load: (id) =>
                                    id === `\0${virtualId}`
                                        ? source
                                        : undefined,
                            },
                        ],
                    },
                });
            },
        },
    };
}
