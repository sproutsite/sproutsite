import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates call-to-action props, content and link targets', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-cta-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Services\ndescription: Examples\n',
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import { CallToAction } from 'sproutsite/components';\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const content = '\n\n## Ready to start?\n\nTell us what you need.\n\n';
        // The heading inside the component opens the section.
        validate(
            `<CallToAction href="/" label="Get in touch">${content}</CallToAction>`,
        );
        validate(
            `<CallToAction href="/#example-ready-to-start" label="Get in touch" secondaryHref="https://example.com/" secondaryLabel="See prices" tone="muted">${content}</CallToAction>`,
        );
        for (const body of [
            `<CallToAction label="Get in touch">${content}</CallToAction>`,
            `<CallToAction href="/" label="">${content}</CallToAction>`,
            '<CallToAction href="/" label="Get in touch" />',
            `<CallToAction href="/" label="A" secondaryHref="/">${content}</CallToAction>`,
            `<CallToAction href="/" label="A" secondaryLabel="B">${content}</CallToAction>`,
            `<CallToAction href="/" label="A" tone="dark">${content}</CallToAction>`,
            `<CallToAction href="/" label="A" size="lg">${content}</CallToAction>`,
            `<CallToAction href="javascript:alert(1)" label="A">${content}</CallToAction>`,
        ])
            assert.throws(() => validate(body), /CallToAction/, body);
        assert.throws(
            () =>
                validate(
                    `<CallToAction href="/missing/" label="A">${content}</CallToAction>`,
                ),
            /internal link target does not exist: \/missing\//,
        );
        assert.throws(
            () =>
                validate(
                    `<CallToAction href="/" label="A" secondaryHref="/missing/" secondaryLabel="B">${content}</CallToAction>`,
                ),
            /internal link target does not exist: \/missing\//,
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
