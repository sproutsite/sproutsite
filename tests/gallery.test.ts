import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function withPage(
    run: (validate: (body: string, imports?: string) => void) => void,
) {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-gallery-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Gallery\ndescription: Examples\n',
        );
        for (const name of ['one.png', 'two.png'])
            copyFileSync(
                'src/content/pages/showcase/_assets/cards.png',
                join(directory, name),
            );
        run(
            (
                body,
                imports = "import { Gallery, GalleryImage } from 'sproutsite/components';",
            ) => {
                writeFileSync(
                    join(directory, '01-example.mdx'),
                    `import one from './one.png';\nimport two from './two.png';\n${imports}\n\n## Pictures\n\n${body}\n`,
                );
                validateSproutsiteContent(directory);
            },
        );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

test('validates Gallery options and GalleryImage children', () => {
    withPage((validate) => {
        const images =
            '    <GalleryImage src={one} alt="First" caption="Caption" />\n    <GalleryImage src={two} alt="Second" />';
        validate(`<Gallery>\n${images}\n</Gallery>`);
        validate(
            `<Gallery columns={2} aspect="landscape">\n${images}\n</Gallery>`,
        );
        validate(
            `<Gallery columns={4} aspect="portrait">\n${images}\n</Gallery>`,
        );
        for (const body of [
            '<Gallery>\n    <GalleryImage src={one} alt="Only one" />\n</Gallery>',
            `<Gallery columns={5}>\n${images}\n</Gallery>`,
            `<Gallery columns="3">\n${images}\n</Gallery>`,
            `<Gallery aspect="wide">\n${images}\n</Gallery>`,
            `<Gallery gap="small">\n${images}\n</Gallery>`,
            '<Gallery>\n    <GalleryImage src={one} alt="" />\n    <GalleryImage src={two} alt="Second" />\n</Gallery>',
            '<Gallery>\n    <GalleryImage src={one} alt="First" caption="" />\n    <GalleryImage src={two} alt="Second" />\n</Gallery>',
            '<Gallery>\n    <GalleryImage src="/one.png" alt="First" />\n    <GalleryImage src={two} alt="Second" />\n</Gallery>',
            '<Gallery>\n    <GalleryImage src={missing} alt="First" />\n    <GalleryImage src={two} alt="Second" />\n</Gallery>',
            `<Gallery>\n${images}\n\nText between images\n</Gallery>`,
            '<GalleryImage src={one} alt="Outside a gallery" />',
        ])
            assert.throws(() => validate(body), /Gallery/);
    });
});

test('accepts zoom as a boolean ContentImage prop only', () => {
    withPage((validate) => {
        const imports = "import { ContentImage } from 'sproutsite/components';";
        validate('<ContentImage src={one} alt="Plan" zoom />', imports);
        validate(
            '<ContentImage src={one} alt="Plan" width={320} height={240} zoom />',
            imports,
        );
        assert.throws(
            () =>
                validate(
                    '<ContentImage src={one} alt="Plan" zoom="yes" />',
                    imports,
                ),
            /ContentImage/,
        );
    });
});
