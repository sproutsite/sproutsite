import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates ColorSwatch inline, in tables and as a block', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-color-swatch-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Colors\ndescription: Example\n',
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import { ColorSwatch } from 'sproutsite/components';\n\n## Colors\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        for (const body of [
            'Navy <ColorSwatch color="#134b70" /> is the primary color.',
            '<ColorSwatch color="#FFF" label="White" />',
            '<ColorSwatch color="#a63d24" label="Brick red" fill />',
            '<ColorSwatch color="#a63d24" hideValue />',
            '<ColorSwatch color="#a63d24" label="Brick red" hideValue />',
            '<ColorSwatch color="#a63d24" label="Brick red" fill hideValue />',
            '| Theme | Primary |\n| --- | --- |\n| Warm | Brick red <ColorSwatch color="#a63d24" /> |',
        ])
            validate(body);
        for (const body of [
            '<ColorSwatch />',
            '<ColorSwatch color="navy" />',
            '<ColorSwatch color="#134b70cc" />',
            '<ColorSwatch color="#134b70" label="" />',
            '<ColorSwatch color="#134b70" fill={false} />',
            '<ColorSwatch color="#134b70" hideValue={true} />',
            '<ColorSwatch color="#134b70" fill hideValue />',
            '<ColorSwatch color="#134b70" size="lg" />',
            '<ColorSwatch color="#134b70">Navy</ColorSwatch>',
        ])
            assert.throws(() => validate(body), /ColorSwatch/, body);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
