import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function validate(body: string): void {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-select-panels-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Content selector\ndescription: Select examples.\n',
        );
        writeFileSync(
            join(directory, '01-examples.mdx'),
            `import { SelectPanels, SelectPanel } from 'sproutsite/components';\n\n## Examples\n\n${body}\n`,
        );
        validateSproutsiteContent(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

const overview =
    '<SelectPanel value="overview" label="Overview">\n\nOverview\n\n</SelectPanel>';
const details =
    '<SelectPanel value="details" label="Details">\n\nDetails\n\n</SelectPanel>';

test('accepts a value-based initial panel and independent selectors', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="First" initial="details">\n${overview}\n${details}\n</SelectPanels>\n\n<SelectPanels label="Second">\n${overview}\n</SelectPanels>`,
        ),
    );
});

test('rejects duplicate values, unknown initial values, and unwrapped content', () => {
    for (const body of [
        `<SelectPanels label="Group">\n${overview}\n${overview}\n</SelectPanels>`,
        `<SelectPanels label="Group" initial="unknown">\n${overview}\n</SelectPanels>`,
        `<SelectPanels label="Group" initial={1}>\n${overview}\n</SelectPanels>`,
        '<SelectPanels label="Group">\n\nUnwrapped\n\n</SelectPanels>',
    ]) {
        assert.throws(() => validate(body), /SelectPanels requires/);
    }
});

test('accepts frameless as a boolean flag on a panel', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless')}\n${overview}\n</SelectPanels>`,
        ),
    );
});

test('rejects orphan panels and missing labels', () => {
    for (const body of [
        details,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label=""')}\n</SelectPanels>`,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless="yes"')}\n</SelectPanels>`,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless={false}')}\n</SelectPanels>`,
    ]) {
        assert.throws(
            () => validate(body),
            /SelectPanel must be a direct child/,
        );
    }
});
