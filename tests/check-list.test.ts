import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function validate(body: string): void {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-check-list-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Check list\ndescription: Check list examples.\n',
        );
        writeFileSync(
            join(directory, '01-examples.mdx'),
            `import { CheckList } from 'sproutsite/components';\n\n## Examples\n\n${body}\n`,
        );
        validateSproutsiteContent(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

test('accepts one unordered Markdown list', () => {
    assert.doesNotThrow(() =>
        validate('<CheckList>\n\n- First\n- Second\n\n</CheckList>'),
    );
});

test('rejects props, ordered lists, other content, and several lists', () => {
    for (const body of [
        '<CheckList tone="brand">\n\n- First\n\n</CheckList>',
        '<CheckList>\n\n1. First\n\n</CheckList>',
        '<CheckList>\n\nA paragraph.\n\n</CheckList>',
        '<CheckList>\n\n- First\n\nText\n\n- Second\n\n</CheckList>',
        '<CheckList />',
    ]) {
        assert.throws(() => validate(body), /CheckList accepts/);
    }
});
