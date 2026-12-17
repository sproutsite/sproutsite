import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates stats structure, options, values and icon names', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-stats-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Stats\ndescription: Examples\n',
        );
        const validate = (body: string, imports = '{ Stats, Stat }') => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import ${imports} from 'sproutsite/components';\n\n## Figures\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const one = '<Stat title="Customers" value="150" />';
        validate(`<Stats>\n${one}\n</Stats>`);
        validate(`<Stats>\n${one}\n</Stats>`, '{ Stat, Stats }');
        validate(
            '<Stats layout="vertical" variant="plain" color="#134b70">\n<Stat title="Customers" value="150+" description="Since 2006" icon="Users" />\n<Stat title="Response" value="24 h" />\n</Stats>',
        );
        validate(`<Stats color="success">\n${one}\n</Stats>`);
        for (const body of [
            '<Stats>\n</Stats>',
            `<Stats>\n${`${one}\n`.repeat(7)}</Stats>`,
            `<Stats layout="grid">\n${one}\n</Stats>`,
            `<Stats variant="card">\n${one}\n</Stats>`,
            `<Stats color="red">\n${one}\n</Stats>`,
            `<Stats unknown="x">\n${one}\n</Stats>`,
            `<Stats>\nText\n${one}\n</Stats>`,
            '<Stats>\n<Stat title="" value="1" />\n</Stats>',
            '<Stats>\n<Stat title="Customers" />\n</Stats>',
            '<Stats>\n<Stat title="Customers" value={150} />\n</Stats>',
            '<Stats>\n<Stat title="Customers" value="150" description="" />\n</Stats>',
            '<Stats>\n<Stat title="Customers" value="150" icon="users-icon" />\n</Stats>',
            '<Stats>\n<Stat title="Customers" value="150">\nText\n</Stat>\n</Stats>',
            one,
        ])
            assert.throws(() => validate(body), /Stats|Stat must/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
