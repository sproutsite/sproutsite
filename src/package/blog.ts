import { getCollection, getEntry } from 'astro:content';
import type { blogPatterns } from '../lib/sproutsite/blog-sources.js';
import { localeOf } from '../lib/sproutsite/language-links.js';
import type { SiteConfig } from '../lib/sproutsite/types.js';

/** Query optional collections only after Astro has written their first entry. */
export async function getBlogCollection<C extends keyof typeof blogPatterns>(
    collection: C,
) {
    const state = await getEntry('sproutsiteBlogState', 'readiness');
    return state?.data[collection] ? getCollection(collection) : [];
}

/** Articles of one locale, newest first, as listed on the blog overview. */
export async function getBlogPosts(locale: string) {
    return (await getBlogCollection('blogPages'))
        .filter((entry) => localeOf(entry.id) === locale)
        .sort(
            (left, right) =>
                right.data.pubDate.getTime() - left.data.pubDate.getTime(),
        );
}

export function blogTitle(site: SiteConfig): string {
    return site.blog?.hero?.title ?? 'Blog';
}

/** Feed title as listed in feed readers, with the website name for context. */
export function blogFeedTitle(site: SiteConfig): string {
    const title = blogTitle(site);
    return title.toLowerCase().includes(site.name.toLowerCase())
        ? title
        : `${title} – ${site.name}`;
}

export function blogDescription(site: SiteConfig): string {
    return (
        site.blog?.hero?.description ??
        (site.i18n.locale === 'de'
            ? 'Neuigkeiten, Entscheidungen und Meilensteine.'
            : 'Updates, decisions, and milestones.')
    );
}
