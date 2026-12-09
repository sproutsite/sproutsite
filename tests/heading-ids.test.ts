import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import type { Root } from 'hast';
import {
    headingIdPrefixes,
    sectionKey,
} from '../src/lib/sproutsite/heading-ids.js';
import { rehypeUniqueHeadingIds } from '../src/lib/sproutsite/rehype-ids.js';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('heading ID prefixes omit the section number and locale suffix', () => {
    assert.equal(sectionKey('/site/pages/08-dividers.de.mdx'), 'dividers');
    assert.deepEqual(
        headingIdPrefixes('/site/pages/08-dividers.de.mdx', [
            '08-dividers.de.mdx',
            '08-dividers.mdx',
        ]),
        { stable: 'dividers', legacy: '08-dividers-de', collision: false },
    );
    assert.deepEqual(headingIdPrefixes('/site/pages/hero.md', []), {
        stable: 'hero',
        legacy: 'hero',
        collision: false,
    });
});

test('sections with the same name on one page keep numbered prefixes', () => {
    const siblings = ['02-icons.mdx', '05-icons.mdx', '02-icons.de.mdx'];
    assert.equal(
        headingIdPrefixes('02-icons.mdx', siblings).stable,
        '02-icons',
    );
    assert.equal(headingIdPrefixes('05-icons.mdx', siblings).collision, true);
    // Only one German section uses the name, so its prefix stays stable.
    assert.equal(
        headingIdPrefixes('02-icons.de.mdx', siblings).stable,
        'icons',
    );
});

test('rendered headings use the stable ID and keep the numbered ID as an alias', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-heading-ids-'));
    try {
        const path = join(directory, '08-dividers.mdx');
        writeFileSync(path, '');
        const tree: Root = {
            type: 'root',
            children: [
                {
                    type: 'element',
                    tagName: 'h2',
                    properties: { id: 'between-columns' },
                    children: [{ type: 'text', value: 'Between columns' }],
                },
            ],
        };
        rehypeUniqueHeadingIds()(tree, { path });
        const heading = tree.children[0];
        assert.ok(heading?.type === 'element');
        assert.equal(heading.properties.id, 'dividers-between-columns');
        const alias = heading.children[0];
        assert.ok(alias?.type === 'element');
        assert.equal(alias.properties.id, '08-dividers-between-columns');
        assert.equal(alias.children.length, 0);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('validation accepts stable and numbered fragments', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-stable-links-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Start\ndescription: Link examples.\n',
        );
        writeFileSync(
            join(directory, '01-links.md'),
            '## Links\n\n[Stable](/#details-more)\n\n[Numbered](/#02-details-more)\n',
        );
        writeFileSync(join(directory, '02-details.md'), '## More\n\nText.\n');
        assert.doesNotThrow(() => validateSproutsiteContent(directory));
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
