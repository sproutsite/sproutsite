import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { stringify } from 'yaml';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import {
    siteStatisticsConsent,
    statisticsConsentIntegration,
    type StatisticsConsentOptions,
} from '../src/package/statistics-consent.js';

const matomo = {
    id: 'matomo',
    name: 'Matomo',
    provider: 'matomo',
    url: 'https://matomo.example.com/',
    siteId: '1',
} as const;

function options(
    services: StatisticsConsentOptions['services'],
): StatisticsConsentOptions {
    return { revision: 1, privacyPolicy: '/privacy-policy/', services };
}

/** Runs the setup hook and returns the generated virtual module. */
function virtualModule(
    settings: StatisticsConsentOptions,
    root = process.cwd(),
): string {
    const integration = statisticsConsentIntegration(settings);
    let source = '';
    const setup = integration.hooks['astro:config:setup'] as (
        context: unknown,
    ) => void;
    setup({
        command: 'build',
        config: { root: pathToFileURL(`${root}/`) },
        injectScript: () => {},
        updateConfig: (config: {
            vite: { plugins: { load(id: string): string | undefined }[] };
        }) => {
            source =
                config.vite.plugins[0]!.load(
                    '\0virtual:sproutsite/statistics-consent',
                ) ?? '';
        },
    });
    return source;
}

test('the built-in Matomo provider passes its validated settings to a lazy adapter', () => {
    const source = virtualModule(
        options([
            {
                ...matomo,
                siteId: 2,
                cookies: false,
                excludedQueryParams: ['fbclid'],
            },
            {
                id: 'google-analytics',
                name: 'Google Analytics 4',
                provider: 'google-analytics',
                measurementId: 'G-TEST123',
            },
        ]),
    );
    assert.match(source, /import\("[^"]+\/src\/package\/matomo\.ts"\)/);
    assert.match(
        source,
        /createMatomo\(\{"url":"https:\/\/matomo\.example\.com\/","siteId":"2","cookies":false,"excludedQueryParams":\["fbclid"\]\}\)/,
    );
    assert.match(source, /createGoogleAnalytics\("G-TEST123"\)/);
    // Matomo has no consent key, so switching from a local adapter with the
    // same id and name keeps the visitors' saved choice.
    assert.match(source, /"id":"matomo","name":"Matomo"\}/);
    assert.match(
        virtualModule(options([matomo])),
        /"siteId":"1","cookies":true\}/,
    );
});

test('the built-in Matomo provider rejects unsafe or incomplete settings', () => {
    for (const invalid of [
        { ...matomo, url: 'http://matomo.example.com/' },
        { ...matomo, url: 'https://matomo.example.com' },
        { ...matomo, url: 'javascript:alert(1)//' },
        { ...matomo, siteId: '0' },
        { ...matomo, siteId: 'abc' },
        { ...matomo, scriptUrl: 'https://cdn.example.com/matomo' },
        { ...matomo, excludedQueryParams: [''] },
        { ...matomo, trackerUrl: 'https://matomo.example.com/' },
        { id: 'matomo', name: 'Matomo', provider: 'matomo', siteId: '1' },
    ])
        assert.throws(() =>
            statisticsConsentIntegration(
                options([invalid] as StatisticsConsentOptions['services']),
            ),
        );
    assert.throws(
        () =>
            statisticsConsentIntegration(
                options([matomo, { ...matomo, id: 'matomo-second' }]),
            ),
        /at most one built-in Matomo service/,
    );
});

test('statistics in site.yaml become the consent options, with per-language privacy paths and descriptions', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-statistics-'));
    mkdirSync(join(root, 'src/content'), { recursive: true });
    mkdirSync(join(root, 'src/site-scripts/consent'), { recursive: true });
    const base = {
        name: 'Website',
        url: 'https://example.com',
        base: '/',
        i18n: { locale: 'en', defaultLocale: 'en', locales: ['en', 'de'] },
        header: { links: [{ label: 'Home', href: '/' }] },
        footer: { text: 'Footer', links: [] },
    };
    const write = (file: string, value: unknown) =>
        writeFileSync(join(root, 'src/content', file), stringify(value));
    const load = () =>
        siteStatisticsConsent([
            loadSiteConfig('en', root),
            loadSiteConfig('de', root),
        ]);
    try {
        write('site.yaml', base);
        assert.equal(load(), undefined);
        write('site.yaml', {
            ...base,
            statistics: {
                privacyPolicy: '/privacy-policy/',
                description: 'English text',
                services: [matomo, { id: 'plausible', name: 'Plausible' }],
            },
        });
        write('site.de.yaml', {
            statistics: {
                privacyPolicy: '/datenschutz/',
                description: 'Deutscher Text',
            },
        });
        const options = load()!;
        assert.deepEqual(
            { ...options, services: undefined },
            {
                revision: 1,
                enabledInBuild: undefined,
                privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
                description: { en: 'English text', de: 'Deutscher Text' },
                services: undefined,
            },
        );
        // A service without provider loads src/site-scripts/consent/<id>.ts.
        assert.throws(
            () => virtualModule(options, root),
            /Statistics service plausible needs a provider .* \.\/src\/site-scripts\/consent\/plausible\.ts/,
        );
        writeFileSync(
            join(root, 'src/site-scripts/consent/plausible.ts'),
            'export default { start() {}, stop() {} };',
        );
        assert.match(
            virtualModule(options, root),
            /import\("[^"]+\/src\/site-scripts\/consent\/plausible\.ts"\)/,
        );
        // Services, revision and the switch are shared by all languages.
        write('site.de.yaml', { statistics: { revision: 2 } });
        assert.throws(
            () => loadSiteConfig('de', root),
            /site\.de\.yaml: statistics\.revision is shared/,
        );
        write('site.yaml', base);
        write('site.de.yaml', {
            statistics: { privacyPolicy: '/datenschutz/' },
        });
        assert.throws(
            () => loadSiteConfig('de', root),
            /site\.de\.yaml: statistics needs a statistics block with services in site\.yaml/,
        );
        write('site.de.yaml', {});
        write('site.yaml', {
            ...base,
            statistics: { privacyPolicy: 'privacy', services: [matomo] },
        });
        assert.throws(
            () => loadSiteConfig('en', root),
            /site\.yaml: statistics\.privacyPolicy/,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test('invalid services name the field and the configuration source', () => {
    assert.throws(
        () =>
            statisticsConsentIntegration(
                options([{ ...matomo, url: 'https://matomo.example.com' }]),
                'statistics in src/content/site.yaml',
            ),
        /Invalid statistics in src\/content\/site\.yaml: services\.0\.url: Enter the Matomo address with a trailing slash/,
    );
    assert.throws(
        () =>
            statisticsConsentIntegration(
                options([
                    {
                        id: 'x',
                        name: 'X',
                        provider: 'plausible',
                    } as unknown as StatisticsConsentOptions['services'][number],
                ]),
            ),
        /services\.0\.provider/,
    );
});
