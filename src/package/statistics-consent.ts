import type { AstroIntegration } from 'astro';
import { realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { supportedLocale, type Locale } from '../lib/sproutsite/locales.js';
import type { SiteConfig } from '../lib/sproutsite/types.js';

const policyPath = z.string().regex(/^\/(?:[a-z0-9-]+\/)+$/);
const description = z.string().trim().min(1);
const httpsUrl = (ending: RegExp, message: string) =>
    z
        .string()
        .regex(
            /^https:\/\/[^/?#\s]+(?:\/[^?#\s]*)?$/,
            'Use an https:// address.',
        )
        .refine((value) => URL.canParse(value), 'Enter a valid address.')
        .regex(ending, message);
const serviceInfo = {
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().trim().min(1),
};
const consentSchema = z
    .strictObject({
        revision: z.number().int().positive(),
        enabledInBuild: z.boolean().optional(),
        // Accept older configurations. Dev now uses the same setting as build.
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
                z.discriminatedUnion('provider', [
                    z.strictObject({
                        ...serviceInfo,
                        provider: z.undefined().optional(),
                        // Defaults to ./src/site-scripts/consent/<id>.ts.
                        entry: z
                            .string()
                            .regex(
                                /^\.\/src\/site-scripts\/consent\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.ts$/,
                            )
                            .optional(),
                    }),
                    z.strictObject({
                        ...serviceInfo,
                        provider: z.literal('matomo'),
                        url: httpsUrl(
                            /\/$/,
                            'Enter the Matomo address with a trailing slash, for example https://matomo.example.com/.',
                        ),
                        siteId: z
                            .union([
                                z.string().regex(/^[1-9]\d*$/),
                                z.number().int().positive(),
                            ])
                            .transform(String),
                        cookies: z.boolean().default(true),
                        excludedQueryParams: z
                            .array(z.string().trim().min(1))
                            .optional(),
                        scriptUrl: httpsUrl(
                            /\.js$/,
                            'Enter the address of the Matomo script ending in .js.',
                        ).optional(),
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
    .superRefine(({ services }, context) => {
        for (const [provider, label] of [
            ['google-analytics', 'Google Analytics 4'],
            ['matomo', 'Matomo'],
        ] as const)
            if (
                services.filter((service) => service.provider === provider)
                    .length > 1
            )
                context.addIssue({
                    code: 'custom',
                    path: ['services'],
                    message: `Configure at most one built-in ${label} service.`,
                });
    });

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
    services: (StatisticsServiceInfo & {
        load(): Promise<{ default: StatisticsConsentAdapter }>;
    })[];
};

const virtualId = 'virtual:sproutsite/statistics-consent';
function modulePath(file: string) {
    return fileURLToPath(new URL(file, import.meta.url))
        .split(sep)
        .join('/');
}
const client = modulePath('./statistics-consent-browser.ts');
const googleAnalytics = modulePath('./google-analytics.ts');
const matomo = modulePath('./matomo.ts');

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
        if (service.provider === 'matomo') {
            const { url, siteId, cookies, excludedQueryParams, scriptUrl } =
                service;
            const matomoSettings = JSON.stringify({
                url,
                siteId,
                cookies,
                excludedQueryParams,
                scriptUrl,
            });
            return `{ ...${info}, load: () => (matomoAdapter ??= import(${JSON.stringify(matomo)}).then(({ createMatomo }) => ({ default: createMatomo(${matomoSettings}) }))) }`;
        }
        if (service.provider === 'google-analytics')
            return `{ ...${info}, load: () => (googleAnalyticsAdapter ??= import(${JSON.stringify(googleAnalytics)}).then(({ createGoogleAnalytics }) => ({ default: createGoogleAnalytics(${JSON.stringify(service.measurementId)}) }))) }`;

        const entry = service.entry ?? `./src/site-scripts/consent/${id}.ts`;
        let physicalPath: string;
        try {
            physicalPath = realpathSync(resolve(root, entry));
            if (!statSync(physicalPath).isFile()) throw new Error();
        } catch {
            throw new Error(
                `Statistics service ${id} needs a provider such as matomo or google-analytics, or a local TypeScript adapter at ${entry}.`,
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

/**
 * Builds the consent options from the `statistics` block in site.yaml.
 * `privacyPolicy` and `description` may differ per language.
 */
export function siteStatisticsConsent(
    configs: readonly SiteConfig[],
): StatisticsConsentOptions | undefined {
    const statistics = configs[0]?.statistics;
    if (!statistics) return undefined;
    const perLocale = <T>(read: (config: SiteConfig) => T) => {
        const values = Object.fromEntries(
            configs.map((config) => [
                supportedLocale(config.i18n.locale),
                read(config),
            ]),
        ) as Record<Locale, T>;
        return configs.length === 1 ? read(configs[0]!) : values;
    };
    return {
        revision: statistics.revision ?? 1,
        enabledInBuild: statistics.enabled,
        privacyPolicy: perLocale(
            (config) => config.statistics!.privacyPolicy,
        ) as StatisticsConsentOptions['privacyPolicy'],
        description: statistics.description
            ? (perLocale(
                  (config) => config.statistics!.description!,
              ) as StatisticsConsentOptions['description'])
            : undefined,
        services: statistics.services as StatisticsConsentOptions['services'],
    };
}

export function statisticsConsentIntegration(
    options: StatisticsConsentOptions | undefined,
    source = 'statisticsConsent',
): AstroIntegration {
    let settings: z.output<typeof consentSchema> | undefined;
    if (options !== undefined) {
        const parsed = consentSchema.safeParse(options);
        if (!parsed.success)
            throw new Error(
                `Invalid ${source}: ${parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')}`,
            );
        settings = parsed.data;
    }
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
                if (
                    settings &&
                    settings.enabledInBuild !== false &&
                    (command === 'dev' || command === 'build')
                ) {
                    const services = buildServices(
                        settings,
                        realpathSync(fileURLToPath(config.root)),
                    );
                    source = `let googleAnalyticsAdapter;
                    let matomoAdapter;
                    export const statisticsConsent = {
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
