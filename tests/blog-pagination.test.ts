import assert from 'node:assert/strict';
import test from 'node:test';
import {
    blogListPageLabel,
    blogListRoute,
    blogListRoutePattern,
    paginateBlog,
    paginationItems,
} from '../src/lib/sproutsite/blog-pagination.js';
import { languageLinks } from '../src/lib/sproutsite/language-links.js';

const posts = Array.from({ length: 19 }, (_, index) => index + 1);

test('blog pagination keeps one page when off and splits by the configured count', () => {
    for (const pagination of [undefined, 'off'] as const)
        assert.deepEqual(paginateBlog(posts, pagination), [
            { items: posts, current: 1, total: 1 },
        ]);
    const pages = paginateBlog(posts, 9);
    assert.deepEqual(
        pages.map((page) => [page.current, page.total, page.items.length]),
        [
            [1, 3, 9],
            [2, 3, 9],
            [3, 3, 1],
        ],
    );
    assert.deepEqual(pages[2]!.items, [19]);
    assert.equal(paginateBlog(posts, 19).length, 1);
    assert.equal(paginateBlog(posts, 100).length, 1);
    assert.equal(paginateBlog(posts, 1).length, 19);
    assert.deepEqual(paginateBlog([], 9), [
        { items: [], current: 1, total: 1 },
    ]);
    assert.deepEqual(paginateBlog([], 'off'), [
        { items: [], current: 1, total: 1 },
    ]);
});

test('overview routes keep /blog/ for the first page and number the others', () => {
    assert.equal(blogListRoute(1), '/blog/');
    assert.equal(blogListRoute(2), '/blog/2/');
    assert.equal(blogListRoute(12), '/blog/12/');
    for (const invalid of [0, -1, 1.5])
        assert.throws(() => blogListRoute(invalid));
    assert.ok(blogListRoutePattern.test('/blog/2/'));
    assert.ok(!blogListRoutePattern.test('/blog/'));
    assert.ok(!blogListRoutePattern.test('/blog/02/'));
    assert.ok(!blogListRoutePattern.test('/blog/license/'));
    assert.equal(blogListPageLabel('en', 2, 3), 'Page 2 of 3');
    assert.equal(blogListPageLabel('de', 2, 3), 'Seite 2 von 3');
});

test('pagination shows the first, last and neighboring pages with gaps between', () => {
    assert.deepEqual(paginationItems(1, 1), [1]);
    assert.deepEqual(paginationItems(1, 3), [1, 2, 3]);
    assert.deepEqual(paginationItems(1, 5), [1, 2, 'gap', 5]);
    assert.deepEqual(paginationItems(3, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(paginationItems(4, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(paginationItems(5, 10), [1, 'gap', 4, 5, 6, 'gap', 10]);
    assert.deepEqual(paginationItems(10, 10), [1, 'gap', 9, 10]);
});

test('later overview pages switch language to the first overview page', () => {
    const pages = [
        { id: 'page', data: {} },
        { id: 'page.de', data: {} },
    ];
    const articles = [{ id: '2026-11-15.license' }];
    assert.deepEqual(
        languageLinks(pages, articles, ['en', 'de'], 'en', '/blog/2/').map(
            (option) => option.route,
        ),
        ['/blog/', '/blog/'],
    );
    // An article whose slug looks like a page number keeps its own links.
    assert.deepEqual(
        languageLinks(
            pages,
            [{ id: '2026-11-15.2' }, { id: '2026-11-15.2.de' }],
            ['en', 'de'],
            'de',
            '/blog/2/',
        ).map((option) => option.route),
        ['/blog/2/', '/blog/2/'],
    );
});
