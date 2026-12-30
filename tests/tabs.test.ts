import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function validate(body: string): void {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-tabs-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Tabs\ndescription: Tab examples.\n',
        );
        writeFileSync(
            join(directory, '01-tabs.mdx'),
            `import { Tabs, Tab } from 'sproutsite/components';\n\n## Tab examples\n\n${body}\n`,
        );
        validateSproutsiteContent(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

const panels =
    '<Tab title="Overview">\n\nAn overview.\n\n</Tab>\n\n<Tab title="Details">\n\nDetails.\n\n</Tab>';

test('accepts independent Tabs groups and all documented variants', () => {
    for (const variant of ['border', 'box', 'lift']) {
        assert.doesNotThrow(() =>
            validate(
                `<Tabs label="First" variant="${variant}" initial={2}>\n${panels}\n</Tabs>\n\n<Tabs label="Second">\n${panels}\n</Tabs>`,
            ),
        );
    }
});

test('accepts both Tabs surfaces', () => {
    for (const surface of ['box', 'inherit'])
        assert.doesNotThrow(() =>
            validate(
                `<Tabs label="Example" surface="${surface}">\n${panels}\n</Tabs>`,
            ),
        );
});

test('rejects invalid Tabs props and child relationships', () => {
    for (const props of [
        'label=""',
        'label="Example" variant="unknown"',
        'label="Example" surface="dark"',
        'label="Example" surface="#134b70"',
        'label="Example" initial={0}',
        'label="Example" initial={3}',
        'label="Example" initial={1.5}',
        'label="Example" initial="1"',
        'label="Example" class="custom"',
        'label="Example" initial={1 + 1}',
    ]) {
        assert.throws(
            () => validate(`<Tabs ${props}>\n${panels}\n</Tabs>`),
            /Tabs requires/,
        );
    }
    assert.throws(() => validate('<Tabs label="Empty" />'), /Tabs requires/);
    assert.throws(
        () => validate('<Tab title="Orphan">\n\nContent\n\n</Tab>'),
        /Tab must be a direct child/,
    );
    assert.throws(
        () =>
            validate(
                '<Tabs label="Group">\n<Tab title="">\n\nContent\n\n</Tab>\n</Tabs>',
            ),
        /non-empty title/,
    );
    assert.throws(
        () => validate('<Tabs label="Group">\n\nUnwrapped content\n\n</Tabs>'),
        /Tabs requires/,
    );
});

test('accepts nested Tabs with independent initial selections and nested code fences', () => {
    const fence = String.fromCharCode(96);
    assert.doesNotThrow(() =>
        validate(
            `<Tabs label="Example">\n<Tab title="Preview">\n<Tabs label="Inner" variant="box" initial={2}>\n${panels}\n</Tabs>\n</Tab>\n<Tab title="Code">\n\n${fence.repeat(4)}mdx\n<Tabs label="Sample">\n<Tab title="Commands">\n\n${fence.repeat(3)}sh\nnpm run build\n${fence.repeat(3)}\n\n</Tab>\n</Tabs>\n${fence.repeat(4)}\n\n</Tab>\n</Tabs>`,
        ),
    );
});
