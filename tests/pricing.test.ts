import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

const plan = (attributes: string, content = '- Support by email') =>
    `<PricingPlan ${attributes}>\n${content}\n</PricingPlan>`;

test('validates pricing plans, actions and included services', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-pricing-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Pricing\ndescription: Examples\n',
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import { Pricing, PricingPlan } from 'sproutsite/components';\n\n## Prices\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        validate(`<Pricing>\n${plan('name="Basic" price="€49"')}\n</Pricing>`);
        validate(
            `<Pricing color="#134b70">\n${plan('name="Basic" price="€49" period="per month" description="For small offices." actionLabel="Ask" actionHref="/contact/"')}\n${plan('name="Plus" price="€99" featured badge="Most popular" headingLevel={2}')}\n</Pricing>`,
        );
        for (const body of [
            `<Pricing>\n</Pricing>`,
            `<Pricing>\n${Array(5).fill(plan('name="A" price="1"')).join('\n')}\n</Pricing>`,
            `<Pricing color="pink">\n${plan('name="A" price="1"')}\n</Pricing>`,
            plan('name="Outside" price="1"'),
            `<Pricing>\n${plan('price="1"')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A"')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1"', '')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" actionLabel="Ask"')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" actionLabel="Ask" actionHref="javascript:alert(1)"')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" featured="yes"')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" headingLevel={1}')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" period=""')}\n</Pricing>`,
            `<Pricing>\n${plan('name="A" price="1" icon="Check"')}\n</Pricing>`,
        ])
            assert.throws(() => validate(body), /Pricing/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
