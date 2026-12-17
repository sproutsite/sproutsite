import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates mockup type, image, alternative text and url', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-mockup-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Mockups\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/mockups/_assets/demo-default-phone.jpg',
            join(directory, 'shot.jpg'),
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import shot from './shot.jpg';\nimport { Mockup } from 'sproutsite/components';\n\n## Screens\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        validate('<Mockup image={shot} imageAlt="Homepage" />');
        validate(
            '<Mockup type="browser" url="https://example.com" image={shot} imageAlt="Homepage" />',
        );
        validate('<Mockup type="phone" image={shot} imageAlt="Homepage" />');
        validate('<Mockup type="window" image={shot} imageAlt="Homepage" />');
        for (const body of [
            '<Mockup imageAlt="Homepage" />',
            '<Mockup image={shot} />',
            '<Mockup image={shot} imageAlt="" />',
            '<Mockup image="/shot.jpg" imageAlt="Homepage" />',
            '<Mockup image={other} imageAlt="Homepage" />',
            '<Mockup type="tablet" image={shot} imageAlt="Homepage" />',
            '<Mockup type="phone" url="https://example.com" image={shot} imageAlt="Homepage" />',
            '<Mockup url="" image={shot} imageAlt="Homepage" />',
            '<Mockup image={shot} imageAlt="Homepage">\nText\n</Mockup>',
        ])
            assert.throws(() => validate(body), /Mockup/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
