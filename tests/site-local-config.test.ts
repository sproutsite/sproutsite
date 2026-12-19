import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';

test('site.local.yaml and site.<locale>.local.yaml overlay their committed files', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-local-'));
    const content = join(root, 'src/content');
    mkdirSync(content, { recursive: true });
    const write = (file: string, value: unknown) =>
        writeFileSync(join(content, file), stringify(value));
    try {
        write('site.yaml', {
            name: 'Website',
            url: 'https://example.com',
            base: '/',
            i18n: { locale: 'en', defaultLocale: 'en', locales: ['en', 'de'] },
            header: { links: [{ label: 'Home', href: '/' }] },
            footer: { text: 'Footer', links: [] },
        });
        write('site.de.yaml', { footer: { text: 'Fußzeile' } });
        // Without local files, the committed configuration applies unchanged.
        assert.equal(loadSiteConfig('en', root).statistics, undefined);
        assert.equal(loadSiteConfig('de', root).footer.text, 'Fußzeile');

        write('site.local.yaml', {
            footer: { text: 'Local footer' },
            statistics: {
                privacyPolicy: '/privacy-policy/',
                services: [{ id: 'matomo', name: 'Matomo' }],
            },
        });
        write('site.de.local.yaml', {
            statistics: { privacyPolicy: '/datenschutz/' },
        });
        const english = loadSiteConfig('en', root);
        const german = loadSiteConfig('de', root);
        // Objects inherit fields from the file they overlay.
        assert.equal(english.footer.text, 'Local footer');
        assert.deepEqual(english.footer.links, []);
        assert.equal(english.statistics?.privacyPolicy, '/privacy-policy/');
        // The committed language file still wins over site.local.yaml.
        assert.equal(german.footer.text, 'Fußzeile');
        assert.equal(german.statistics?.privacyPolicy, '/datenschutz/');
        assert.deepEqual(german.statistics?.services, [
            { id: 'matomo', name: 'Matomo' },
        ]);

        write('site.local.yaml', { base: 'demo' });
        assert.throws(
            () => loadSiteConfig(undefined, root),
            /Invalid src\/content\/site\.yaml \+ site\.local\.yaml: base/,
        );
        write('site.local.yaml', {});
        write('site.de.local.yaml', { theme: 'minimal' });
        assert.throws(
            () => loadSiteConfig('de', root),
            /site\.de\.yaml \+ site\.de\.local\.yaml: theme is shared/,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
