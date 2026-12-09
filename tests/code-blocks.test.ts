import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import rehypeExpressiveCode from 'rehype-expressive-code';
import { codeBlockOptions } from '../src/package/code-blocks.js';

async function render(markdown: string, path: string): Promise<string> {
    const processor = await createMarkdownProcessor({
        syntaxHighlight: false,
        rehypePlugins: [[rehypeExpressiveCode, codeBlockOptions]],
    });
    const result = await processor.render(markdown, {
        fileURL: pathToFileURL(path),
    });
    return result.code;
}

const block = '```text title="Prompt" wrap\nCreate a website.\n```\n';

test('code blocks get a copy button labeled in the content file language', async () => {
    const english = await render(block, '/site/src/content/pages/01-start.md');
    const german = await render(
        block,
        '/site/src/content/pages/01-start.de.md',
    );
    assert.match(english, /<button title="Copy to clipboard"/);
    assert.match(german, /<button title="In Zwischenablage kopieren"/);
});

test('code blocks render title and wrapping and stay keyboard-focusable', async () => {
    const html = await render(block, '/site/src/content/pages/01-start.md');
    assert.match(html, /<span class="title">Prompt<\/span>/);
    assert.match(html, /<pre[^>]*class="[^"]*\bwrap\b/);
    assert.match(html, /<pre[^>]*tabindex="0"/);
    assert.doesNotMatch(html, /role="region"/);
});
