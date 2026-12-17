import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates steps structure, layout, colors and icon names', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-steps-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Steps\ndescription: Examples\n',
        );
        const validate = (body: string, imports = '{ Steps, Step }') => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import ${imports} from 'sproutsite/components';\n\n## Process\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const two =
            '<Step title="Call">\nWe listen.\n</Step>\n<Step title="Plan" />';
        validate(`<Steps>\n${two}\n</Steps>`);
        validate(`<Steps>\n${two}\n</Steps>`, '{ Step, Steps }');
        validate(
            '<Steps layout="vertical" color="#134b70">\n<Step title="Call" icon="Phone">\nWe listen.\n</Step>\n<Step title="Plan" icon="ClipboardList" />\n</Steps>',
        );
        validate(`<Steps color="success">\n${two}\n</Steps>`);
        for (const body of [
            '<Steps>\n<Step title="Only one" />\n</Steps>',
            `<Steps>\n${'<Step title="Step" />\n'.repeat(9)}</Steps>`,
            `<Steps layout="grid">\n${two}\n</Steps>`,
            `<Steps color="red">\n${two}\n</Steps>`,
            `<Steps color={"primary"}>\n${two}\n</Steps>`,
            `<Steps unknown="x">\n${two}\n</Steps>`,
            `<Steps>\nText\n${two}\n</Steps>`,
            '<Steps>\n<Step title="" />\n<Step title="Plan" />\n</Steps>',
            '<Steps>\n<Step title="Call" icon="phone-icon" />\n<Step title="Plan" />\n</Steps>',
            '<Steps>\n<Step title="Call" open />\n<Step title="Plan" />\n</Steps>',
            '<Step title="Outside" />',
        ])
            assert.throws(() => validate(body), /Steps|Step must/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
