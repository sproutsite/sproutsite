import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

test('validates avatar and team member props, images and heading levels', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-avatar-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Team\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/avatars/_assets/portrait-anna.png',
            join(directory, 'anna.png'),
        );
        const validate = (imports: string, body: string) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `${imports}\n\n## Team\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        };
        const avatar = "import { Avatar } from 'sproutsite/components';";
        const member = "import { TeamMember } from 'sproutsite/components';";
        const image = "import anna from './anna.png';";
        validate(avatar, '<Avatar name="Anna Berger" />');
        validate(
            `${image}\n${avatar}`,
            '<Avatar name="Anna Berger" image={anna} size="xl" shape="rounded" color="#134b70" decorative />',
        );
        validate(member, '<TeamMember name="Anna Berger" role="Support" />');
        validate(
            `${image}\n${member}`,
            '<TeamMember name="Anna Berger" role="Support" image={anna} layout="horizontal" variant="plain" color="success" headingLevel={4}>\nShort text.\n</TeamMember>',
        );
        for (const [imports, body] of [
            [avatar, '<Avatar />'],
            [avatar, '<Avatar name="" />'],
            [avatar, '<Avatar name="A" size="huge" />'],
            [avatar, '<Avatar name="A" shape="square" />'],
            [avatar, '<Avatar name="A" color="red" />'],
            [avatar, '<Avatar name="A" decorative="yes" />'],
            [avatar, '<Avatar name="A" image="/anna.png" />'],
            [avatar, '<Avatar name="A" image={missing} />'],
            [avatar, '<Avatar name="A">\nText\n</Avatar>'],
            [member, '<TeamMember name="A" />'],
            [member, '<TeamMember name="A" role="" />'],
            [member, '<TeamMember name="A" role="B" layout="grid" />'],
            [member, '<TeamMember name="A" role="B" variant="card" />'],
            [member, '<TeamMember name="A" role="B" headingLevel={1} />'],
            [member, '<TeamMember name="A" role="B" headingLevel="3" />'],
            [member, '<TeamMember name="A" role="B" size="xl" />'],
        ])
            assert.throws(() => validate(imports, body), /Avatar|TeamMember/);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});
