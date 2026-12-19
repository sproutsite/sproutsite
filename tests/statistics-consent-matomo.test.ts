import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import {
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
function virtualModule(settings: StatisticsConsentOptions): string {
    const integration = statisticsConsentIntegration(settings);
    let source = '';
    const setup = integration.hooks['astro:config:setup'] as (
        context: unknown,
    ) => void;
    setup({
        command: 'build',
        config: { root: pathToFileURL(`${process.cwd()}/`) },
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
