import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function validate(body: string): void {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-select-panels-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Content selector\ndescription: Select examples.\n',
        );
        writeFileSync(
            join(directory, '01-examples.mdx'),
            `import { SelectPanels, SelectPanel, SelectPanelVariant } from 'sproutsite/components';\n\n## Examples\n\n${body}\n`,
        );
        validateSproutsiteContent(directory);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

const overview =
    '<SelectPanel value="overview" label="Overview">\n\nOverview\n\n</SelectPanel>';
const details =
    '<SelectPanel value="details" label="Details">\n\nDetails\n\n</SelectPanel>';

test('accepts a value-based initial panel and independent selectors', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="First" initial="details">\n${overview}\n${details}\n</SelectPanels>\n\n<SelectPanels label="Second">\n${overview}\n</SelectPanels>`,
        ),
    );
});

test('rejects duplicate values, unknown initial values, and unwrapped content', () => {
    for (const body of [
        `<SelectPanels label="Group">\n${overview}\n${overview}\n</SelectPanels>`,
        `<SelectPanels label="Group" initial="unknown">\n${overview}\n</SelectPanels>`,
        `<SelectPanels label="Group" initial={1}>\n${overview}\n</SelectPanels>`,
        '<SelectPanels label="Group">\n\nUnwrapped\n\n</SelectPanels>',
    ]) {
        assert.throws(() => validate(body), /SelectPanels requires/);
    }
});

test('accepts frameless as a boolean flag on a panel', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless')}\n${overview}\n</SelectPanels>`,
        ),
    );
});

test('rejects orphan panels and missing labels', () => {
    for (const body of [
        details,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label=""')}\n</SelectPanels>`,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless="yes"')}\n</SelectPanels>`,
        `<SelectPanels label="Group">\n${details.replace('label="Details"', 'label="Details" frameless={false}')}\n</SelectPanels>`,
    ]) {
        assert.throws(
            () => validate(body),
            /SelectPanel must be a direct child/,
        );
    }
});

test('accepts button controls with Lucide icons and rejects invalid values', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="Group" control="buttons">\n${details.replace('label="Details"', 'label="Details" icon="PersonCycling"')}\n${overview}\n</SelectPanels>\n\n<SelectPanels label="Second" control="select">\n${overview}\n</SelectPanels>`,
        ),
    );
    assert.throws(
        () =>
            validate(
                `<SelectPanels label="Group" control="tabs">\n${overview}\n</SelectPanels>`,
            ),
        /SelectPanels requires/,
    );
    for (const icon of ['bike', '', 'Bike Icon']) {
        assert.throws(
            () =>
                validate(
                    `<SelectPanels label="Group" control="buttons">\n${details.replace('label="Details"', `label="Details" icon="${icon}"`)}\n</SelectPanels>`,
                ),
            /SelectPanel must be/,
        );
    }
});

test('accepts a framed group with headings and a copy button', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="Group" control="buttons" labelIcon="Layers" framed panelTitle="Your prompt" panelTitleIcon="SquareTerminal" copy="Copy prompt" copyHint="Paste it into your agent.">\n${overview}\n</SelectPanels>`,
        ),
    );
    for (const props of [
        'labelIcon="layers"',
        'framed="yes"',
        'panelTitle=""',
        'panelTitleIcon="SquareTerminal"',
        'copyHint="Paste it."',
        'copy=""',
    ]) {
        assert.throws(
            () =>
                validate(
                    `<SelectPanels label="Group" ${props}>\n${overview}\n</SelectPanels>`,
                ),
            /SelectPanels requires/,
        );
    }
});

const variants =
    '<SelectPanel value="plan" label="Plan">\n<SelectPanelVariant label="Net">\n\nNet\n\n</SelectPanelVariant>\n<SelectPanelVariant label="Gross">\n\nGross\n\n</SelectPanelVariant>\n</SelectPanel>';

test('accepts a toggle when every panel has exactly two variants', () => {
    assert.doesNotThrow(() =>
        validate(
            `<SelectPanels label="Group" toggle="Show gross prices" toggleOff="Show net prices">\n${variants}\n${variants.replace('value="plan"', 'value="other"')}\n</SelectPanels>`,
        ),
    );
});

test('rejects variants without toggle, a missing second variant, and stray variants', () => {
    for (const [body, message] of [
        [
            `<SelectPanels label="Group">\n${variants}\n</SelectPanels>`,
            /SelectPanels requires/,
        ],
        [
            `<SelectPanels label="Group" toggle="Switch">\n${overview}\n</SelectPanels>`,
            /SelectPanels requires/,
        ],
        [
            `<SelectPanels label="Group" toggle="Switch">\n${variants.replace(/<SelectPanelVariant label="Gross">[\s\S]*?<\/SelectPanelVariant>\n/, '')}\n</SelectPanels>`,
            /SelectPanels requires/,
        ],
        [
            `<SelectPanels label="Group" toggle="">\n${variants}\n</SelectPanels>`,
            /SelectPanels requires/,
        ],
        [
            `<SelectPanels label="Group" toggleOff="Off">\n${overview}\n</SelectPanels>`,
            /SelectPanels requires/,
        ],
        [
            '<SelectPanelVariant label="Alone">\n\nText\n\n</SelectPanelVariant>',
            /SelectPanelVariant must be/,
        ],
        [
            `<SelectPanels label="Group" toggle="Switch">\n${variants.replace('label="Net"', 'label=""')}\n</SelectPanels>`,
            /SelectPanelVariant must be/,
        ],
    ] as const) {
        assert.throws(() => validate(body), message);
    }
});
