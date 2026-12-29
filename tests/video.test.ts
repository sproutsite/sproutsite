import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';
import {
    videoEmbedUrl,
    videoOpenUrl,
    videoSourceError,
} from '../src/lib/sproutsite/videos.js';

function withPage(run: (validate: (body: string) => void) => void) {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-video-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Video\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/_assets/cards.png',
            join(directory, 'poster.png'),
        );
        run((body) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import poster from './poster.png';\nimport { VideoEmbed } from 'sproutsite/components';\n\n## Video\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        });
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

test('validates VideoEmbed options', () => {
    withPage((validate) => {
        for (const body of [
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" />',
            '<VideoEmbed provider="youtube" id="a_b-c_d-e_f" title="Tour" start={90} image={poster} privacyPolicy="/privacy-policy/" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" start={0} />',
        ])
            validate(body);
        for (const body of [
            '<VideoEmbed id="37aEF6uFIPs" title="Tour" />',
            '<VideoEmbed provider="vimeo" id="37aEF6uFIPs" title="Tour" />',
            '<VideoEmbed provider="youtube" title="Tour" />',
            '<VideoEmbed provider="youtube" id="https://www.youtube.com/watch?v=37aEF6uFIPs" title="Tour" />',
            '<VideoEmbed provider="youtube" id="short" title="Tour" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" start="90" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" start={1.5} />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" start={-5} />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" image="/poster.png" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" privacyPolicy="https://example.com/" />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour" autoplay />',
            '<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="Tour">\n    Text\n</VideoEmbed>',
        ])
            assert.throws(() => validate(body), /VideoEmbed/, body);
    });
});

test('builds video addresses without contacting YouTube', () => {
    const embed = new URL(
        videoEmbedUrl(
            'youtube',
            { id: '37aEF6uFIPs', start: 90 },
            { language: 'de' },
        ),
    );
    assert.equal(embed.origin, 'https://www.youtube-nocookie.com');
    assert.equal(embed.pathname, '/embed/37aEF6uFIPs');
    assert.equal(embed.searchParams.get('rel'), '0');
    assert.equal(embed.searchParams.get('hl'), 'de');
    assert.equal(embed.searchParams.get('start'), '90');
    // Autoplay is added by the browser script, only after a click.
    assert.equal(embed.searchParams.has('autoplay'), false);
    assert.equal(
        new URL(
            videoEmbedUrl('youtube', { id: '37aEF6uFIPs' }, { language: 'en' }),
        ).searchParams.has('start'),
        false,
    );
    assert.equal(
        videoOpenUrl('youtube', { id: '37aEF6uFIPs', start: 90 }),
        'https://www.youtube.com/watch?v=37aEF6uFIPs&t=90s',
    );
    assert.match(
        videoSourceError('youtube', { id: 'nope' }) ?? '',
        /11-character/,
    );
    assert.match(
        videoSourceError('youtube', { id: '37aEF6uFIPs', start: -1 }) ?? '',
        /whole number/,
    );
    assert.equal(videoSourceError('youtube', { id: '37aEF6uFIPs' }), undefined);
});
