import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates logo strip props, items and link targets', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-logos-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Customers\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/logo-strip/_assets/logo-company.png',
            join(directory, 'company.png'),
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import company from './company.png';\nimport { LogoStrip, LogoStripItem } from 'sproutsite/components';\n\n## Customers\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const item = '<LogoStripItem image={company} name="Company" />';
        validate(`<LogoStrip>\n    ${item}\n</LogoStrip>`);
        validate(
            `<LogoStrip size="lg" grayscale>\n    ${item}\n    <LogoStripItem image={company} name="Company" href="https://example.com/" />\n    <LogoStripItem image={company} name="Company" href="/" />\n</LogoStrip>`,
        );
        validate(`<LogoStrip grayscale={false}>\n    ${item}\n</LogoStrip>`);
        for (const body of [
            '<LogoStrip />',
            `<LogoStrip size="xl">\n    ${item}\n</LogoStrip>`,
            `<LogoStrip grayscale="yes">\n    ${item}\n</LogoStrip>`,
            `<LogoStrip columns={3}>\n    ${item}\n</LogoStrip>`,
            `<LogoStrip>\n    ${item}\n    Text\n</LogoStrip>`,
            item,
            '<LogoStrip>\n    <LogoStripItem name="Company" />\n</LogoStrip>',
            '<LogoStrip>\n    <LogoStripItem image={company} name="" />\n</LogoStrip>',
            '<LogoStrip>\n    <LogoStripItem image="/company.png" name="Company" />\n</LogoStrip>',
            '<LogoStrip>\n    <LogoStripItem image={company} name="Company" href="javascript:alert(1)" />\n</LogoStrip>',
        ])
            assert.throws(() => validate(body), /LogoStrip/, body);
        assert.throws(
            () =>
                validate(
                    '<LogoStrip>\n    <LogoStripItem image={company} name="Company" href="/missing/" />\n</LogoStrip>',
                ),
            /internal link target does not exist: \/missing\//,
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
