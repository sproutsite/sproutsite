import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

const body = `## Imports

<Columns>
<Column span={6}>

<Card>
### First

A card.
</Card>

</Column>
<Column span={6}>

A column.

</Column>
</Columns>
`;

test('accepts documented components from sproutsite/components in any combination and order', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-mdx-imports-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Imports\ndescription: Import examples.\n',
        );
        const validate = (imports: string) => {
            writeFileSync(
                join(directory, '01-imports.mdx'),
                `${imports}\n\n${body}`,
            );
            validateSproutsiteContent(directory);
        };
        for (const imports of [
            "import { Card, CardActions, Column, Columns } from 'sproutsite/components';",
            "import { Columns, Card, Column } from 'sproutsite/components';",
            "import {\n    Card,\n    Column,\n    Columns,\n    Eyebrow,\n    Feature,\n} from 'sproutsite/components';",
            "import { Column, Columns } from 'sproutsite/components';\nimport { Card } from 'sproutsite/components';",
            'import { Card, Column, Columns } from "sproutsite/components"',
        ])
            assert.doesNotThrow(() => validate(imports), imports);

        for (const [imports, message] of [
            [
                "import { Card, Column, Columns, Script } from 'sproutsite/components';",
                /supported components: .*Card/,
            ],
            [
                "import { Card as Box, Column, Columns } from 'sproutsite/components';",
                /without renaming/,
            ],
            [
                "import { Card, Column, Columns, DefaultHeader } from 'sproutsite/components';",
                /without renaming/,
            ],
            [
                "import * as components from 'sproutsite/components';",
                /without renaming/,
            ],
            ["import Card from 'sproutsite/components';", /without renaming/],
            [
                "import {} from 'sproutsite/components';",
                /at least one component/,
            ],
            [
                "import { Card, Column, Columns } from 'sproutsite';",
                /may only import supported components/,
            ],
            [
                "import { Card, Column, Columns } from 'sproutsite/components/extra';",
                /may only import supported components/,
            ],
        ] as const)
            assert.throws(() => validate(imports), message, imports);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('accepts relative image imports with ./ or several ../ segments', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-mdx-images-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Images\ndescription: Image import examples.\n',
        );
        const validate = (imports: string) => {
            writeFileSync(
                join(directory, '01-images.mdx'),
                `import { Card, Column, Columns } from 'sproutsite/components';\n${imports}\n\n${body}`,
            );
            validateSproutsiteContent(directory);
        };
        for (const imports of [
            "import team from './_assets/team.png';",
            "import team from '../_assets/team.webp';",
            "import team from '../../../../shared/images/team.jpg';",
        ])
            assert.doesNotThrow(() => validate(imports), imports);

        for (const imports of [
            "import team from '@agency/shared/images/team.png';",
            "import team from '/images/team.png';",
            "import team from '.../team.png';",
            "import team from '../../shared/team.svg';",
        ])
            assert.throws(
                () => validate(imports),
                /may only import supported components/,
                imports,
            );
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
