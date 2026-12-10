import rss from '@astrojs/rss';
import type { APIRoute, GetStaticPaths } from 'astro';
import { loadSiteConfig } from '../lib/sproutsite/site-config.js';
import {
    blogFeedRoute,
    blogRouteFromId,
    canonicalUrl,
} from '../lib/sproutsite/urls.js';
import { blogDescription, blogFeedTitle, getBlogPosts } from './blog.js';

export const prerender = true;

// One feed per locale with articles: `/blog/rss.xml` for the default locale,
// `/<locale>/blog/rss.xml` otherwise. Locales without articles get no file.
export const getStaticPaths = (async () => {
    const { i18n } = loadSiteConfig();
    const paths = [];
    for (const locale of i18n.locales) {
        if ((await getBlogPosts(locale)).length === 0) continue;
        paths.push({
            params: {
                locale: locale === i18n.defaultLocale ? undefined : locale,
            },
            props: { locale },
        });
    }
    return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
    const locale = String(props.locale);
    const site = loadSiteConfig(locale);
    return rss({
        title: blogFeedTitle(site),
        description: blogDescription(site),
        site: canonicalUrl('/blog/', site),
        items: (await getBlogPosts(locale)).map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: canonicalUrl(blogRouteFromId(post.id), site),
        })),
        customData: `<language>${site.i18n.locale}</language><atom:link href="${canonicalUrl(blogFeedRoute, site)}" rel="self" type="application/rss+xml"/>`,
        xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    });
};
