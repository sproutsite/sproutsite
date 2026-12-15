import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';

test('validates header links, separators, menus, and CTA variants', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-header-'));
    const previousDirectory = process.cwd();
    mkdirSync(join(directory, 'src/content'), { recursive: true });
    const link = { label: 'Home', href: '/' };
    const cta = { type: 'cta', label: 'Contact', href: '/contact/' };
    const configure = (links: unknown[]) => {
        writeFileSync(
            join(directory, 'src/content/site.yaml'),
            stringify({
                name: 'Test site',
                url: 'https://example.org',
                base: '/',
                language: 'en',
                header: { links },
                footer: { text: 'Footer', links: [] },
            }),
        );
        return loadSiteConfig().header.links;
    };
    try {
        process.chdir(directory);
        assert.deepEqual(configure([link, { type: 'separator' }, cta]), [
            link,
            { type: 'separator' },
            { ...cta, variant: 'primary' },
        ]);
        assert.deepEqual(configure([{ ...link, type: 'link' }]), [
            { ...link, type: 'link' },
        ]);
        assert.deepEqual(configure([link, { type: 'language-switcher' }]), [
            link,
            { type: 'language-switcher' },
        ]);
        assert.deepEqual(
            configure([
                { ...link, icon: 'Sprout' },
                { ...cta, icon: 'Mail' },
            ]),
            [
                { ...link, icon: 'Sprout' },
                { ...cta, icon: 'Mail', variant: 'primary' },
            ],
        );
        const menu = {
            type: 'menu',
            label: 'Project',
            icon: 'Sprout',
            links: [
                { label: 'About', href: '/about/', icon: 'Info' },
                { label: 'GitHub', href: 'https://github.com/example' },
            ],
        };
        assert.deepEqual(configure([menu, cta]), [
            menu,
            { ...cta, variant: 'primary' },
        ]);
        for (const variant of [
            'primary',
            'secondary',
            'accent',
            'neutral',
            'info',
            'success',
            'warning',
            'error',
        ]) {
            assert.deepEqual(configure([{ ...cta, variant }]), [
                { ...cta, variant },
            ]);
        }
        for (const invalid of [
            [{ ...cta, variant: 'unknown' }],
            [{ type: 'cta', label: 'Missing destination' }],
            [{ ...link, type: 'unknown' }],
            [{ ...link, variant: 'primary' }],
            [{ type: 'separator' }],
            ['|'],
            [{ ...link, icon: '' }],
            [{ ...cta, icon: 'mail' }],
            [{ ...cta, icon: 123 }],
            [link, { type: 'separator', icon: 'Mail' }],
            [link, { type: 'language-switcher', href: '/' }],
            [{ ...menu, links: [] }],
            [{ ...menu, label: '' }],
            [{ ...menu, href: '/' }],
            [{ ...menu, links: [menu] }],
            [{ ...menu, links: [cta] }],
            [{ type: 'menu', label: 'Missing links' }],
            [{ ...menu, links: Array.from({ length: 11 }, () => link) }],
        ]) {
            assert.throws(() => configure(invalid), /header.links/);
        }
    } finally {
        process.chdir(previousDirectory);
        rmSync(directory, { recursive: true, force: true });
    }
});
