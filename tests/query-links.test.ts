import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';
import { withBase } from '../src/lib/sproutsite/urls.js';

test('validates query links against their page path and preserves fragment checks', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-query-links-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Start\ndescription: Link examples.\n',
        );
        mkdirSync(join(directory, 'faq'));
        writeFileSync(
            join(directory, 'faq/page.yaml'),
            'title: FAQ\ndescription: Answers.\n',
        );
        const section = join(directory, '01-links.md');
        writeFileSync(
            section,
            '## Links\n\n[FAQ](/faq/?ref=showcase)\n\n[FAQ title](/faq?ref=showcase#page-title)\n',
        );
        assert.doesNotThrow(() => validateSproutsiteContent(directory));
        assert.equal(
            withBase('/faq/?ref=showcase#page-title', '/demo/'),
            '/demo/faq/?ref=showcase#page-title',
        );
        writeFileSync(
            section,
            '## Links\n\n[Missing page](/missing/?ref=showcase)\n',
        );
        assert.throws(
            () => validateSproutsiteContent(directory),
            /internal link target does not exist/,
        );
        writeFileSync(
            section,
            '## Links\n\n[Missing fragment](/faq/?ref=showcase#missing)\n',
        );
        assert.throws(
            () => validateSproutsiteContent(directory),
            /internal link fragment does not exist/,
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('accepts fragments of headings in files that are validated later', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-forward-links-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Start\ndescription: Link examples.\n',
        );
        writeFileSync(
            join(directory, '01-links.md'),
            '## Links\n\n[Later section](/#02-details-more)\n\n[FAQ answer](/faq/#01-questions-shipping)\n',
        );
        writeFileSync(join(directory, '02-details.md'), '## More\n\nText.\n');
        mkdirSync(join(directory, 'faq'));
        writeFileSync(
            join(directory, 'faq/page.yaml'),
            'title: FAQ\ndescription: Answers.\n',
        );
        writeFileSync(
            join(directory, 'faq/01-questions.md'),
            '## Shipping\n\nAnswer.\n',
        );
        assert.doesNotThrow(() => validateSproutsiteContent(directory));
        writeFileSync(
            join(directory, '01-links.md'),
            '## Links\n\n[Missing answer](/faq/#01-questions-returns)\n',
        );
        assert.throws(
            () => validateSproutsiteContent(directory),
            /01-links\.md.*internal link fragment does not exist/s,
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('accepts links to the generated blog overview and its articles', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-blog-links-'));
    const directory = join(root, 'pages');
    try {
        mkdirSync(directory);
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Start\ndescription: Link examples.\n',
        );
        const section = join(directory, '01-links.md');
        writeFileSync(section, '## Links\n\n[Blog](/blog/)\n');
        assert.throws(
            () => validateSproutsiteContent(directory),
            /internal link target does not exist: \/blog\//,
        );
        mkdirSync(join(root, 'blog/2026-11-08.first-post'), {
            recursive: true,
        });
        writeFileSync(
            join(root, 'blog/2026-11-08.first-post/page.yaml'),
            'title: First post\n',
        );
        writeFileSync(
            section,
            '## Links\n\n[Blog](/blog/)\n\n[First post](/blog/first-post/)\n',
        );
        assert.doesNotThrow(() => validateSproutsiteContent(directory));
        writeFileSync(section, '## Links\n\n[Missing post](/blog/other/)\n');
        assert.throws(
            () => validateSproutsiteContent(directory),
            /internal link target does not exist: \/blog\/other\//,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
