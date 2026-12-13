import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
    findPlaceholderPages,
    resolveLegalPlaceholders,
} from '../src/package/legal-placeholders.js';
import {
    legalPlaceholdersVariable,
    requireCompleteLegalDetails,
} from '../src/lib/sproutsite/legal-placeholders.js';

test('legalPlaceholders defaults to error and accepts only error or warn', () => {
    assert.equal(resolveLegalPlaceholders(undefined), 'error');
    assert.equal(resolveLegalPlaceholders('error'), 'error');
    assert.equal(resolveLegalPlaceholders('warn'), 'warn');
    assert.throws(
        () => resolveLegalPlaceholders('ignore'),
        /legalPlaceholders must be "error" or "warn"/,
    );
});

test('findPlaceholderPages lists only built pages that show example legal details', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sproutsite-placeholders-'));
    try {
        const page = (path: string, html: string) => {
            mkdirSync(join(dir, path, '..'), { recursive: true });
            writeFileSync(join(dir, path), html);
        };
        const marked =
            '<div data-sproutsite-placeholder="legal-identity">Max</div>';
        page('index.html', '<p>Home</p>');
        page('legal-notice/index.html', marked);
        page(
            'de/datenschutz/index.html',
            '<span data-sproutsite-placeholder="privacy-infrastructure">6</span>',
        );
        page('404.html', marked);
        page('styles/site.css', marked);
        assert.deepEqual(findPlaceholderPages(dir), [
            '/404.html',
            '/de/datenschutz/',
            '/legal-notice/',
        ]);
        page('legal-notice/index.html', '<div>Ada Example</div>');
        page('de/datenschutz/index.html', '<span>6</span>');
        page('404.html', '<p>Not found</p>');
        assert.deepEqual(findPlaceholderPages(dir), []);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('legal details are required in production unless the website opts in to warn', () => {
    const previous = process.env[legalPlaceholdersVariable];
    try {
        delete process.env[legalPlaceholdersVariable];
        assert.equal(requireCompleteLegalDetails(false), false);
        assert.equal(requireCompleteLegalDetails(true), true);
        process.env[legalPlaceholdersVariable] = 'error';
        assert.equal(requireCompleteLegalDetails(true), true);
        process.env[legalPlaceholdersVariable] = 'warn';
        assert.equal(requireCompleteLegalDetails(true), false);
    } finally {
        if (previous === undefined)
            delete process.env[legalPlaceholdersVariable];
        else process.env[legalPlaceholdersVariable] = previous;
    }
});
