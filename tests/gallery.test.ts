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

test('validates Carousel options and CarouselImage children', () => {
    withPage((validate) => {
        const imports =
            "import { Carousel, CarouselImage } from 'sproutsite/components';";
        const images =
            '    <CarouselImage src={one} alt="First" caption="Caption" />\n    <CarouselImage src={two} alt="Second" />';
        validate(`<Carousel>\n${images}\n</Carousel>`, imports);
        validate(
            `<Carousel columns={1} aspect="square" label="Projects">\n${images}\n</Carousel>`,
            imports,
        );
        validate(
            `<Carousel columns={3} aspect="portrait">\n${images}\n</Carousel>`,
            imports,
        );
        validate(`<Carousel autoplay={3}>\n${images}\n</Carousel>`, imports);
        validate(
            `<Carousel layout="center" aspect="square" autoplay={5}>\n${images}\n</Carousel>`,
            imports,
        );
        validate(
            `<Carousel layout="row" columns={3}>\n${images}\n</Carousel>`,
            imports,
        );
        validate(
            `<Carousel columns={1} autoplay={30}>\n${images}\n</Carousel>`,
            imports,
        );
        for (const body of [
            '<Carousel>\n    <CarouselImage src={one} alt="Only one" />\n</Carousel>',
            `<Carousel autoplay={2}>\n${images}\n</Carousel>`,
            `<Carousel autoplay={31}>\n${images}\n</Carousel>`,
            `<Carousel autoplay={4.5}>\n${images}\n</Carousel>`,
            `<Carousel autoplay="6">\n${images}\n</Carousel>`,
            `<Carousel autoplay>\n${images}\n</Carousel>`,
            `<Carousel columns={4}>\n${images}\n</Carousel>`,
            `<Carousel layout="stage">\n${images}\n</Carousel>`,
            `<Carousel layout={'center'}>\n${images}\n</Carousel>`,
            `<Carousel layout="center" columns={2}>\n${images}\n</Carousel>`,
            `<Carousel columns="2">\n${images}\n</Carousel>`,
            `<Carousel aspect="wide">\n${images}\n</Carousel>`,
            `<Carousel label="">\n${images}\n</Carousel>`,
            `<Carousel loop>\n${images}\n</Carousel>`,
            '<Carousel>\n    <CarouselImage src={one} alt="" />\n    <CarouselImage src={two} alt="Second" />\n</Carousel>',
            '<Carousel>\n    <CarouselImage src={one} alt="First" caption="" />\n    <CarouselImage src={two} alt="Second" />\n</Carousel>',
            '<Carousel>\n    <CarouselImage src="/one.png" alt="First" />\n    <CarouselImage src={two} alt="Second" />\n</Carousel>',
            `<Carousel>\n${images}\n\nText between images\n</Carousel>`,
            '<CarouselImage src={one} alt="Outside a carousel" />',
            '<Gallery>\n    <CarouselImage src={one} alt="First" />\n    <CarouselImage src={two} alt="Second" />\n</Gallery>',
        ])
            assert.throws(
                () =>
                    validate(
                        body,
                        `${imports}\nimport { Gallery, GalleryImage } from 'sproutsite/components';`,
                    ),
                /Carousel|Gallery/,
            );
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
