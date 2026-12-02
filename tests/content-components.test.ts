import assert from 'node:assert/strict';
import {
    mkdirSync,
    mkdtempSync,
    rmSync,
    symlinkSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { loadContentComponents } from '../src/lib/sproutsite/content-components.js';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('only project-owned Astro files can be registered for content', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-content-components-'));
    try {
        const directory = join(root, 'src/components');
        const registry = join(root, 'src/content-components.yaml');
        const component = join(directory, 'PriceList.astro');
        mkdirSync(directory, { recursive: true });
        writeFileSync(component, '<dl></dl>');
        assert.equal(loadContentComponents(root).size, 0);

        writeFileSync(
            registry,
            'PriceList: ./src/components/PriceList.astro\n',
        );
        assert.equal(loadContentComponents(root).get('PriceList'), component);

        for (const [yaml, expected] of [
            ['- PriceList\n', /expected a mapping/],
            [
                'PriceList: ./src/components/PriceList.astro\nPriceList: other\n',
                /keys must be unique/,
            ],
            ['priceList: ./src/components/PriceList.astro\n', /PascalCase/],
            [
                'PriceList: ./src/components/../../outside.astro\n',
                /under src\/components/,
            ],
            [
                'PriceList: ./src/components/Missing.astro\n',
                /existing Astro file/,
            ],
        ] as const) {
            writeFileSync(registry, yaml);
            assert.throws(() => loadContentComponents(root), expected);
        }

        const outside = join(root, 'Outside.astro');
        writeFileSync(outside, '<dl></dl>');
        symlinkSync(outside, join(directory, 'Linked.astro'));
        writeFileSync(registry, 'PriceList: ./src/components/Linked.astro\n');
        assert.throws(
            () => loadContentComponents(root),
            /inside the project's src\/components/,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test('registered MDX imports accept data props while retaining the editorial contract', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-component-mdx-'));
    try {
        const binding = "import PriceList from '@site-components/PriceList';";
        const components = new Map([
            ['PriceList', '/src/components/PriceList.astro'],
        ]);
        const section = join(root, '01-prices.mdx');
        writeFileSync(
            join(root, 'page.yaml'),
            'title: Prices\ndescription: Pricing details.\n',
        );
        const validate = (imports: string, markup: string) => {
            writeFileSync(section, `${imports}\n\n## Prices\n\n${markup}\n`);
            validateSproutsiteContent(root, components);
        };
        assert.doesNotThrow(() =>
            validate(
                `import { Eyebrow } from 'sproutsite/components';\n${binding}`,
                '<Eyebrow>Plans</Eyebrow>\n\n<PriceList plan="Starter" amount={19} taxIncluded={false} featured />',
            ),
        );
        assert.doesNotThrow(() => validate(binding, '<PriceList />'));
        for (const [imports, markup, expected] of [
            ['', '<PriceList />', /unsupported MDX component: PriceList/],
            [
                binding.replaceAll('PriceList', 'Other'),
                '<Other />',
                /unregistered MDX component/,
            ],
            [
                binding.replace('import PriceList', 'import { PriceList }'),
                '<PriceList />',
                /matching default import/,
            ],
            [
                binding.replace('import PriceList', 'import Renamed'),
                '<Renamed />',
                /matching default import/,
            ],
            [
                "import PriceList from '../../components/PriceList.astro';",
                '<PriceList />',
                /may only import supported/,
            ],
            [
                binding,
                '<PriceList amount={1 + 2} />',
                /literal text, numbers, or booleans/,
            ],
            [
                binding,
                '<PriceList {...{ amount: 19 }} />',
                /literal text, numbers, or booleans/,
            ],
            [
                binding,
                '<PriceList client:load />',
                /literal text, numbers, or booleans/,
            ],
            [binding, '<PriceList amount={19} amount={49} />', /unique props/],
            [binding, '<PriceList>Text</PriceList>', /without children/],
            [binding, 'Unused import.', /requires a supported/],
            [
                `${binding}\nexport const data = 1;`,
                '<PriceList />',
                /only supports import statements/,
            ],
        ] as const) {
            assert.throws(() => validate(imports, markup), expected);
        }
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});
