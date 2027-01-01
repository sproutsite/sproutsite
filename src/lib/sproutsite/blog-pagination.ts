import type { Locale } from './locales.js';

/** `blog.pagination` in site.yaml: `off` or the number of articles per page. */
export type BlogPagination = 'off' | number;

export const maxArticlesPerPage = 100;

export interface BlogListPage<T> {
    /** Articles on this page, in overview order. */
    items: T[];
    /** 1-based page number. */
    current: number;
    total: number;
}

/**
 * Splits the overview into pages. `off` or an omitted setting keeps every
 * article on one page; an empty blog still has its first page.
 */
export function paginateBlog<T>(
    posts: readonly T[],
    pagination: BlogPagination | undefined,
): BlogListPage<T>[] {
    const size =
        pagination === undefined || pagination === 'off'
            ? Math.max(posts.length, 1)
            : pagination;
    const total = Math.max(Math.ceil(posts.length / size), 1);
    return Array.from({ length: total }, (_, index) => ({
        items: posts.slice(index * size, (index + 1) * size),
        current: index + 1,
        total,
    }));
}

/** Root-relative route of an overview page: `/blog/` first, then `/blog/2/`. */
export function blogListRoute(page: number): string {
    if (!Number.isInteger(page) || page < 1)
        throw new Error(`Invalid blog overview page: ${page}`);
    return page === 1 ? '/blog/' : `/blog/${page}/`;
}

/** Matches the routes of overview pages from the second one on. */
export const blogListRoutePattern = /^\/blog\/[1-9]\d*\/$/;

/**
 * Page numbers shown in the pagination: always the first and last page and
 * the neighbors of the current one; `gap` stands for skipped numbers.
 */
export function paginationItems(
    current: number,
    total: number,
): (number | 'gap')[] {
    const shown = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((page) => page >= 1 && page <= total)
        .sort((a, b) => a - b);
    return shown.flatMap((page, index) => {
        const previous = shown[index - 1];
        if (previous === undefined || page === previous + 1) return [page];
        // A single skipped number is shown instead of a gap of one.
        return page === previous + 2 ? [previous + 1, page] : ['gap', page];
    });
}

const pageLabels: Record<Locale, (current: number, total: number) => string> = {
    en: (current, total) => `Page ${current} of ${total}`,
    de: (current, total) => `Seite ${current} von ${total}`,
};

/** Title and description suffix of overview pages from the second one on. */
export function blogListPageLabel(
    locale: Locale,
    current: number,
    total: number,
): string {
    return pageLabels[locale](current, total);
}
