import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('accepts noindex as a boolean in page.yaml and rejects other values', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-noindex-'));
    try {
        writeFileSync(join(directory, '01-thanks.md'), '## Thank you\n');
        const validate = (noindex: string) => {
            writeFileSync(
                join(directory, 'page.yaml'),
                `title: Thanks\ndescription: Thank you page.\n${noindex}\n`,
            );
            validateSproutsiteContent(directory);
        };
        for (const value of ['', 'noindex: true', 'noindex: false'])
            assert.doesNotThrow(() => validate(value), value);
        for (const value of ['noindex: yes', 'noindex: "true"', 'noindex: 1'])
            assert.throws(
                () => validate(value),
                /noindex.*must be true or false/,
                value,
            );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
