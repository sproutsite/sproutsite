import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import {
    defaultTheme,
    minimalTheme,
    resolveTheme,
    siteTheme,
    type SproutsiteTheme,
} from '../src/package/themes.js';

test('siteTheme resolves to the official theme named in site.yaml', () => {
    const website: SproutsiteTheme = { name: 'website', extends: siteTheme };
    const omitted = resolveTheme(website);
    assert.equal(omitted.usesSiteTheme, true);
    assert.equal(omitted.colors, 'default');
    assert.deepEqual(omitted.styles, resolveTheme(defaultTheme).styles);

    const minimal = resolveTheme(website, 'minimal');
    assert.equal(minimal.name, 'website');
    assert.equal(minimal.colors, 'minimal');
    assert.deepEqual(minimal.styles, resolveTheme(minimalTheme).styles);

    const direct = resolveTheme(siteTheme, 'immersive');
    assert.equal(direct.name, 'immersive');
    assert.equal(direct.colors, 'immersive');

    assert.equal(resolveTheme(defaultTheme, 'minimal').usesSiteTheme, false);
});

test('site.yaml validates theme and keeps it shared by all languages', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-site-theme-'));
    mkdirSync(join(root, 'src/content'), { recursive: true });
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
    try {
        write('site.yaml', base);
        assert.equal(loadSiteConfig(undefined, root).theme, undefined);
        write('site.yaml', { ...base, theme: 'minimal' });
        assert.equal(loadSiteConfig(undefined, root).theme, 'minimal');
        assert.equal(loadSiteConfig('de', root).theme, 'minimal');
        write('site.yaml', { ...base, theme: 'dark' });
        assert.throws(() => loadSiteConfig(undefined, root), /theme/);
        write('site.yaml', { ...base, theme: 'minimal' });
        write('site.de.yaml', { theme: 'immersive' });
        assert.throws(
            () => loadSiteConfig('de', root),
            /site\.de\.yaml: theme is shared by all languages/,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
