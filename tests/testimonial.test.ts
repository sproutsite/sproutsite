import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates testimonial props, image and quote content', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-testimonial-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Testimonials\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/avatars/_assets/portrait-anna.png',
            join(directory, 'anna.png'),
        );
        const validate = (body: string, image = false) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `${image ? "import anna from './anna.png';\n" : ''}import { Testimonial } from 'sproutsite/components';\n\n## Customers\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        validate(
            '<Testimonial name="Anna Berger">\nGreat support.\n</Testimonial>',
        );
        validate(
            '<Testimonial name="Anna Berger" role="Owner, Berger Law" image={anna} layout="featured" color="#134b70">\nGreat support.\n</Testimonial>',
            true,
        );
        for (const body of [
            '<Testimonial name="Anna Berger" />',
            '<Testimonial name="">\nQuote.\n</Testimonial>',
            '<Testimonial>\nQuote.\n</Testimonial>',
            '<Testimonial name="A" role="">\nQuote.\n</Testimonial>',
            '<Testimonial name="A" layout="grid">\nQuote.\n</Testimonial>',
            '<Testimonial name="A" color="red">\nQuote.\n</Testimonial>',
            '<Testimonial name="A" image="/anna.png">\nQuote.\n</Testimonial>',
            '<Testimonial name="A" rating={5}>\nQuote.\n</Testimonial>',
        ])
            assert.throws(() => validate(body), /Testimonial/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
