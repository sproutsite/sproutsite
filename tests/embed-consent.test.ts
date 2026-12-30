import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates EmbedConsent without props or children', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-embed-consent-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Privacy\ndescription: Example\n',
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import { EmbedConsent } from 'sproutsite/components';\n\n## Embedded content\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        validate('<EmbedConsent />');
        for (const body of [
            '<EmbedConsent service="youtube" />',
            '<EmbedConsent>\n    Text\n</EmbedConsent>',
        ])
            assert.throws(() => validate(body), /EmbedConsent/, body);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
