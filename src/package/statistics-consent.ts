import type { AstroIntegration } from 'astro';
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import type { Locale } from '../lib/sproutsite/locales.js';

const policyPath = z.string().regex(/^\/(?:[a-z0-9-]+\/)+$/);
const description = z.string().trim().min(1);
const serviceInfo = {
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().trim().min(1),
};
const consentSchema = z
    .strictObject({
        revision: z.number().int().positive(),
        enabledInBuild: z.boolean().optional(),
        previewInDev: z.boolean().optional(),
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
                z.union([
                    z.strictObject({
                        ...serviceInfo,
                        entry: z
                            .string()
                            .regex(
                                /^\.\/src\/site-scripts\/consent\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/,
                            ),
                    }),
                    z.strictObject({
                        ...serviceInfo,
                        provider: z.literal('google-analytics'),
                        measurementId: z
                            .string()
                            .regex(
                                /^G-[A-Z0-9]+$/,
                                'Enter a GA4 web stream measurement ID starting with G-.',
                            ),
                    }),
                ]),
            )
            .min(1),
    })
    .refine(
        ({ services }) =>
            services.filter((service) => 'provider' in service).length <= 1,
        {
            path: ['services'],
            message:
                'Configure at most one built-in Google Analytics 4 service.',
        },
    );

export type StatisticsConsentOptions = z.input<typeof consentSchema>;

export interface StatisticsConsentAdapter {
    start(signal: AbortSignal): void | Promise<void>;
    stop(): void;
}

interface StatisticsServiceInfo {
    id: string;
    name: string;
    consentKey?: string;
}

export type StatisticsConsentSettings = {
    revision: number;
    description?: string | Record<Locale, string>;
    privacyPolicy: string | Record<Locale, string>;
} & (
    | { preview: true; services: StatisticsServiceInfo[] }
    | {
          preview: false;
          services: (StatisticsServiceInfo & {
              load(): Promise<{ default: StatisticsConsentAdapter }>;
          })[];
      }
);

const virtualId = 'virtual:sproutsite/statistics-consent';
function modulePath(file: string) {
    return fileURLToPath(new URL(file, import.meta.url))
        .split(sep)
        .join('/');
}
const client = modulePath('./statistics-consent-browser.ts');
const googleAnalytics = modulePath('./google-analytics.ts');

function buildServices(settings: z.output<typeof consentSchema>, root: string) {
    const adapterDirectory = resolve(root, 'src/site-scripts/consent');
    const ids = new Set<string>();
    const entries = new Set<string>();
    return settings.services.map((service) => {
        const { id, name } = service;
        if (ids.has(id))
            throw new Error(`Duplicate statisticsConsent service ID: ${id}`);
        ids.add(id);
        const info = JSON.stringify({
            id,
            name,
            consentKey:
                'measurementId' in service ? service.measurementId : undefined,
        });
        if ('provider' in service)
            return `{ ...${info}, load: () => (googleAnalyticsAdapter ??= import(${JSON.stringify(googleAnalytics)}).then(({ createGoogleAnalytics }) => ({ default: createGoogleAnalytics(${JSON.stringify(service.measurementId)}) }))) }`;

        const { entry } = service;
        let physicalPath: string;
        try {
            physicalPath = realpathSync(resolve(root, entry));
            if (!statSync(physicalPath).isFile()) throw new Error();
        } catch {
            throw new Error(
                `statisticsConsent service ${id} requires a local TypeScript adapter: ${entry}`,
            );
        }
        // Keep adapters out of the automatically executed entry directory.
        const within = relative(adapterDirectory, physicalPath);
        if (within.startsWith('..') || isAbsolute(within))
            throw new Error(
                `statisticsConsent service ${id} adapter must stay in src/site-scripts/consent/: ${entry}`,
            );
        if (entries.has(physicalPath))
            throw new Error(`Duplicate statisticsConsent adapter: ${entry}`);
        entries.add(physicalPath);
        return `{ ...${info}, load: () => import(${JSON.stringify(physicalPath.split(sep).join('/'))}) }`;
    });
}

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
                const preview =
                    command === 'dev' && settings?.previewInDev === true;
                const enabledInBuild =
                    command === 'build' && settings?.enabledInBuild !== false;
                if (settings && (enabledInBuild || preview)) {
                    // The dev module contains service names only. It cannot load adapters.
                    const services = preview
                        ? JSON.stringify(
                              settings.services.map(({ id, name }) => ({
                                  id,
                                  name,
                              })),
                          )
                        : `[${buildServices(settings, realpathSync(fileURLToPath(config.root))).join(',')}]`;
                    source = `let googleAnalyticsAdapter;
                    export const statisticsConsent = {
                        revision: ${settings.revision},
                        description: ${JSON.stringify(settings.description)},
                        privacyPolicy: ${JSON.stringify(settings.privacyPolicy)},
                        preview: ${preview},
                        services: ${services}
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
