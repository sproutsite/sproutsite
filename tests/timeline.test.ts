import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates timeline structure, options, dates and icon names', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-timeline-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Timeline\ndescription: Examples\n',
        );
        const validate = (
            body: string,
            imports = '{ Timeline, TimelineItem }',
        ) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import ${imports} from 'sproutsite/components';\n\n## History\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const two =
            '<TimelineItem date="2006" title="Founded">\nTwo people start in a garage.\n</TimelineItem>\n<TimelineItem date="2024" title="Second office" />';
        validate(`<Timeline>\n${two}\n</Timeline>`);
        validate(
            `<Timeline>\n${two}\n</Timeline>`,
            '{ TimelineItem, Timeline }',
        );
        validate(
            '<Timeline layout="alternate" variant="box" color="#134b70">\n<TimelineItem date="Week 1" title="Kickoff" icon="Flag" />\n<TimelineItem date="Week 4" title="Go-live" icon="Rocket" />\n</Timeline>',
        );
        validate(`<Timeline color="success">\n${two}\n</Timeline>`);
        for (const body of [
            '<Timeline>\n<TimelineItem date="2006" title="Only" />\n</Timeline>',
            `<Timeline>\n${'<TimelineItem date="2006" title="Year" />\n'.repeat(13)}</Timeline>`,
            `<Timeline layout="horizontal">\n${two}\n</Timeline>`,
            `<Timeline variant="card">\n${two}\n</Timeline>`,
            `<Timeline color="red">\n${two}\n</Timeline>`,
            `<Timeline unknown="x">\n${two}\n</Timeline>`,
            `<Timeline>\nText\n${two}\n</Timeline>`,
            '<Timeline>\n<TimelineItem title="No date" />\n<TimelineItem date="2024" title="B" />\n</Timeline>',
            '<Timeline>\n<TimelineItem date="2006" title="" />\n<TimelineItem date="2024" title="B" />\n</Timeline>',
            '<Timeline>\n<TimelineItem date={2006} title="A" />\n<TimelineItem date="2024" title="B" />\n</Timeline>',
            '<Timeline>\n<TimelineItem date="2006" title="A" icon="flag-icon" />\n<TimelineItem date="2024" title="B" />\n</Timeline>',
            '<TimelineItem date="2006" title="Outside" />',
        ])
            assert.throws(() => validate(body), /Timeline/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
