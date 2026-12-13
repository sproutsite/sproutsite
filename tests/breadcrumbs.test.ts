import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { breadcrumbTrail } from '../src/lib/sproutsite/breadcrumbs.js';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';

const labels = new Map([
    ['/services/', 'Services'],
    ['/services/backup/', 'Backup'],
    ['/services/backup/restore-test/', 'Restore test'],
    ['/documentation/', 'Documentation'],
    ['/blog/', 'Notes'],
]);

test('breadcrumbs list the parent pages from the homepage to the direct parent', () => {
    assert.deepEqual(
        breadcrumbTrail('/services/backup/restore-test/', labels, 'en'),
        [
            { label: 'Home', route: '/' },
            { label: 'Services', route: '/services/' },
            { label: 'Backup', route: '/services/backup/' },
        ],
    );
    assert.deepEqual(breadcrumbTrail('/blog/an-article/', labels, 'en'), [
        { label: 'Home', route: '/' },
        { label: 'Notes', route: '/blog/' },
    ]);
});

test('breadcrumbs stay empty for the homepage and top-level pages', () => {
    assert.deepEqual(breadcrumbTrail('/', labels, 'en'), []);
    assert.deepEqual(breadcrumbTrail('/services/', labels, 'en'), []);
    assert.deepEqual(breadcrumbTrail('/contact/', labels, 'de'), []);
});

test('breadcrumbs skip grouping directories without a page', () => {
    assert.deepEqual(
        breadcrumbTrail(
            '/documentation/getting-started/your-website/',
            labels,
            'en',
        ),
        [
            { label: 'Home', route: '/' },
            { label: 'Documentation', route: '/documentation/' },
        ],
    );
});

test('the homepage label is localized unless the homepage sets its own', () => {
    assert.equal(
        breadcrumbTrail('/services/backup/', labels, 'de')[0]?.label,
        'Startseite',
    );
    assert.equal(
        breadcrumbTrail(
            '/services/backup/',
            new Map([...labels, ['/', 'Start']]),
            'en',
        )[0]?.label,
        'Start',
    );
});

test('site.yaml accepts breadcrumbs.enabled and rejects other values', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-breadcrumbs-'));
    mkdirSync(join(root, 'src/content'), { recursive: true });
    const base = {
        name: 'Website',
        url: 'https://example.com',
        base: '/',
        i18n: { locale: 'en', defaultLocale: 'en', locales: ['en'] },
        header: { links: [{ label: 'Home', href: '/' }] },
        footer: { text: 'Footer', links: [] },
    };
    const configure = (value: unknown) =>
        writeFileSync(join(root, 'src/content/site.yaml'), stringify(value));
    try {
        configure(base);
        assert.equal(loadSiteConfig(undefined, root).breadcrumbs, undefined);
        configure({ ...base, breadcrumbs: { enabled: true } });
        assert.deepEqual(loadSiteConfig(undefined, root).breadcrumbs, {
            enabled: true,
        });
        configure({ ...base, breadcrumbs: true });
        assert.throws(() => loadSiteConfig(undefined, root), /breadcrumbs/);
        configure({ ...base, breadcrumbs: { enabled: true, depth: 2 } });
        assert.throws(() => loadSiteConfig(undefined, root), /breadcrumbs/);
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
