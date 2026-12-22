import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('requires image and imageAlt together in hero.md', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-hero-image-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Start\ndescription: A start page.\n',
        );
        const hero = join(directory, 'hero.md');
        const write = (fields: string) =>
            writeFileSync(hero, `---\ntitle: Start\n${fields}---\n\nIntro.\n`);

        write('image: ./_assets/team.jpg\nimageAlt: Our team in the office.\n');
        assert.doesNotThrow(() => validateSproutsiteContent(directory));

        write('image: ./_assets/team.jpg\n');
        assert.throws(
            () => validateSproutsiteContent(directory),
            /imageAlt: is required with image/,
        );

        write('imageAlt: Our team in the office.\n');
        assert.throws(
            () => validateSproutsiteContent(directory),
            /image: is required with imageAlt/,
        );

        write('image: /images/team.jpg\nimageAlt: Our team in the office.\n');
        assert.throws(
            () => validateSproutsiteContent(directory),
            /image: must be a relative local image path/,
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
