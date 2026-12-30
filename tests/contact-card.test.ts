import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates ContactCard and OpeningTime', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-contact-card-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Contact\ndescription: Example\n',
        );
        const validate = (body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import { ContactCard, OpeningTime } from 'sproutsite/components';\n\n## Contact\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const time =
            '<OpeningTime days="Monday to Friday" hours="8:00–17:00" />';
        for (const body of [
            '<ContactCard title="Ferncastle IT" phone="+49 351 1234567" />',
            '<ContactCard title="Ferncastle IT" email="hello@example.com" headingLevel={2} />',
            `<ContactCard title="Ferncastle IT" address="Altmarkt 1, 01067 Dresden" phone="(0351) 123-45/67" note="Closed on holidays.">\n    ${time}\n    <OpeningTime days="Sunday" hours="Closed" />\n</ContactCard>`,
            `<ContactCard title="Ferncastle IT">\n    ${time}\n</ContactCard>`,
        ])
            validate(body);
        for (const body of [
            '<ContactCard phone="+49 351 1234567" />',
            '<ContactCard title="" phone="+49 351 1234567" />',
            '<ContactCard title="Ferncastle IT" />',
            '<ContactCard title="Ferncastle IT" phone="call us" />',
            '<ContactCard title="Ferncastle IT" email="hello" />',
            '<ContactCard title="Ferncastle IT" phone="+49 351 1" note="Closed on holidays." />',
            '<ContactCard title="Ferncastle IT" phone="+49 351 1" headingLevel={1} />',
            '<ContactCard title="Ferncastle IT" phone="+49 351 1" website="https://example.com" />',
            '<ContactCard title="Ferncastle IT">\n    Call us.\n</ContactCard>',
        ])
            assert.throws(() => validate(body), /ContactCard/, body);
        for (const body of [
            time,
            `<ContactCard title="Ferncastle IT">\n    <OpeningTime days="Monday" />\n</ContactCard>`,
            `<ContactCard title="Ferncastle IT">\n    <OpeningTime days="Monday" hours="" />\n</ContactCard>`,
        ])
            assert.throws(() => validate(body), /OpeningTime/, body);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
