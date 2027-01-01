import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { assertSafeNewTabLinks } from './check-link-security.js';
import { assertStructuredData } from './check-structured-data.js';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import {
    blogFeedRoute,
    canonicalUrl,
    contentHref,
    withBase,
} from '../src/lib/sproutsite/urls.js';

const site = loadSiteConfig();
for (const locale of site.i18n.locales) {
    for (const status of [404, 500]) {
        if (existsSync(join('dist', String(status))))
            throw new Error(`Unexpected error page directory: dist/${status}`);
        const suffix = locale === site.i18n.locale ? '' : `-${locale}`;
        if (existsSync(join('dist', locale, String(status))))
            throw new Error(
                `Unexpected localized error page directory: ${locale}/${status}`,
            );
        const file = join('dist', `${status}${suffix}.html`);
        if (!existsSync(file)) throw new Error(`Missing error page: ${file}`);
        const html = readFileSync(file, 'utf8');
        if (
            !html.includes('ss-hero--small') ||
            !html.includes(`lang="${locale}"`) ||
            !html.includes(
                `href="${contentHref('/', loadSiteConfig(locale))}"`,
            ) ||
            !html.includes('ss-section__content') ||
            (
                html
                    .match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
                    ?.match(/<h2\b/g) ?? []
            ).length !== 1 ||
            !html.includes('name="robots" content="noindex, follow"') ||
            (html.match(/<h1\b/g) ?? []).length !== 1 ||
            (html.match(/<main\b/g) ?? []).length !== 1
        )
            throw new Error(`Error page contract failed: ${file}`);
    }
}
const germanSite = site.i18n.locales.includes('de')
    ? loadSiteConfig('de')
    : undefined;
const pages = [
    { route: '/', site },
    { route: '/faq/', site },
    { route: '/info/', site },
    { route: '/showcase/', site },
    { route: '/contact/', site },
    ...(germanSite
        ? [
              { route: '/de/', site: germanSite },
              { route: '/de/kontakt/', site: germanSite },
          ]
        : []),
];
for (const { route, site: pageSite } of pages) {
    const relativeFile =
        route === '/' ? 'index.html' : join(route, 'index.html');
    const path = join('dist', relativeFile);
    if (!existsSync(path)) throw new Error(`Missing generated page: ${path}`);
    const html = readFileSync(path, 'utf8');
    if (
        !html.includes(
            `<link rel="canonical" href="${canonicalUrl(route, pageSite)}"`,
        )
    )
        throw new Error(`Missing canonical for ${route}`);
    if (!/<meta name="description" content="[^"]+"/.test(html))
        throw new Error(`Missing description for ${route}`);
    if (
        (html.match(/<main\b/g) ?? []).length !== 1 ||
        (html.match(/<h1\b/g) ?? []).length !== 1
    )
        throw new Error(`Main/H1 contract failed for ${route}`);
}
const sitemapFiles = readdirSync('dist').filter((name) =>
    /^sitemap.*\.xml$/.test(name),
);
if (sitemapFiles.length !== 1 || sitemapFiles[0] !== 'sitemap.xml')
    throw new Error('Expected exactly one sitemap file: dist/sitemap.xml');
const robots = readFileSync(join('dist', 'robots.txt'), 'utf8');
const sitemapUrl = new URL(withBase('/sitemap.xml', site.base), site.url).href;
if (!robots.split(/\r?\n/).includes(`Sitemap: ${sitemapUrl}`))
    throw new Error('robots.txt must reference the absolute sitemap URL');
const llmsUrl = new URL(withBase('/llms.txt', site.base), site.url).href;
const llms = readFileSync(join('dist', 'llms.txt'), 'utf8');
if (!llms.startsWith('# Sproutsite\n\n> '))
    throw new Error('llms.txt must contain the project title and summary');
for (const match of llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
    const target = new URL(match[1]!);
    if (target.origin !== new URL(site.url).origin) continue;
    if (!target.pathname.startsWith(site.base))
        throw new Error(`llms.txt link misses deployment base: ${target.href}`);
    const relative = target.pathname.slice(site.base.length);
    if (!existsSync(join('dist', relative, 'index.html')))
        throw new Error(`llms.txt links to a missing page: ${target.href}`);
}
const home = readFileSync(join('dist', 'index.html'), 'utf8');
// Metadata must point at emitted files, including after a subpath deployment.
function emittedFile(url: string): string {
    const pathname = new URL(url, site.url).pathname;
    if (!pathname.startsWith(site.base))
        throw new Error(`Brand asset is missing deployment base: ${url}`);
    const file = join('dist', pathname.slice(site.base.length));
    if (!existsSync(file)) throw new Error(`Missing brand asset: ${url}`);
    return file;
}
for (const match of home.matchAll(
    /<link\b[^>]*rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="([^"]+)"/g,
)) {
    emittedFile(match[1]!);
}
const manifest = JSON.parse(
    readFileSync(emittedFile(withBase('/site.webmanifest', site.base)), 'utf8'),
) as {
    name: string;
    start_url: string;
    scope: string;
    icons: { src: string; sizes: string }[];
};
if (
    manifest.name !== site.name ||
    manifest.start_url !== site.base ||
    manifest.scope !== site.base
)
    throw new Error('Manifest does not match site configuration');
if (manifest.icons.map((icon) => icon.sizes).join(',') !== '192x192,512x512')
    throw new Error('Missing web app icon sizes');
for (const icon of manifest.icons) emittedFile(icon.src);
if (site.name === 'Sproutsite') {
    const image = home.match(
        /<meta property="og:image" content="([^"]+)"/,
    )?.[1];
    if (!image || !image.startsWith(site.url))
        throw new Error('Missing absolute product social image');
    emittedFile(image);
}
// Each locale's blog feed: emitted file, absolute base-prefixed article
// links that exist, and discovery from every page head and the overview.
for (const locale of site.i18n.locales) {
    const localeSite = loadSiteConfig(locale);
    const feedHref = contentHref(blogFeedRoute, localeSite);
    const feedFile = join('dist', feedHref.slice(site.base.length));
    if (!existsSync(feedFile))
        throw new Error(`Missing blog feed: ${feedFile}`);
    const feed = readFileSync(feedFile, 'utf8');
    const links = [...feed.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g)];
    if (
        !feed.includes(`<language>${locale}</language>`) ||
        !feed.includes(
            `<atom:link href="${canonicalUrl(blogFeedRoute, localeSite)}"`,
        ) ||
        links.length === 0
    )
        throw new Error(`Blog feed contract failed: ${feedHref}`);
    for (const [, link] of links) {
        const target = new URL(link!);
        if (
            target.origin !== new URL(site.url).origin ||
            !existsSync(
                join(
                    'dist',
                    target.pathname.slice(site.base.length),
                    'index.html',
                ),
            )
        )
            throw new Error(`Blog feed links to a missing article: ${link}`);
    }
    const overview = readFileSync(
        join(
            'dist',
            contentHref('/blog/', localeSite).slice(site.base.length),
            'index.html',
        ),
        'utf8',
    );
    const discovery = new RegExp(
        `<link rel="alternate" type="application/rss\\+xml" title="[^"]+" href="${feedHref}">`,
    );
    const heads = [overview, ...(locale === site.i18n.locale ? [home] : [])];
    if (heads.some((html) => !discovery.test(html.split('</head>', 1)[0]!)))
        throw new Error(`Missing blog feed discovery link for ${locale}`);
    // The visible feed area follows blog.subscribe; the head link above does not.
    const subscribe = localeSite.blog?.subscribe ?? 'off';
    const visible = {
        off: '',
        simple: `<p class="ss-blog-index__feed ss-blog-index__feed--simple"><a href="${feedHref}"`,
        full: `<p class="ss-blog-index__feed-link"><a href="${feedHref}"`,
    }[subscribe];
    const feedAreas = overview.match(/class="ss-blog-index__feed /g) ?? [];
    if (
        (visible && !overview.includes(visible)) ||
        feedAreas.length !== (subscribe === 'off' ? 0 : 1)
    )
        throw new Error(
            `Visible blog feed area does not match blog.subscribe: ${subscribe} for ${locale}`,
        );
}

if (!home.includes(`href="${withBase('/faq/', site.base)}"`))
    throw new Error(
        'Base-prefixed internal links are missing from built output',
    );

// Check localized page targets and anchors against the actual static output.
const htmlFiles = readdirSync('dist', { recursive: true }).filter(
    (file): file is string =>
        typeof file === 'string' &&
        (file === 'index.html' ||
            file.endsWith('/index.html') ||
            /^(404|500)(-[a-z]{2})?\.html$/.test(file)),
);
const htmlByFile = new Map(
    htmlFiles.map((file) => [
        join('dist', file),
        readFileSync(join('dist', file), 'utf8'),
    ]),
);
const sitemapXml = readFileSync(join('dist', 'sitemap.xml'), 'utf8');
const sitemapEntries = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
    (match) => match[1]!,
);
const locations = new Set(
    sitemapEntries.map((entry) => entry.match(/<loc>([^<]+)<\/loc>/)?.[1]),
);
const indexablePages = [...htmlByFile.values()].filter(
    (html) => !html.includes('name="robots" content="noindex, follow"'),
);
if (
    locations.size !== indexablePages.length ||
    sitemapEntries.length !== locations.size
)
    throw new Error('Sitemap must list every indexable page exactly once');
for (const html of indexablePages) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical || !locations.has(canonical))
        throw new Error(`Missing sitemap page: ${canonical}`);
}
for (const entry of sitemapEntries) {
    const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (!lastmod || !Number.isFinite(Date.parse(lastmod)))
        throw new Error('Missing or invalid sitemap lastmod');
    for (const alternate of entry.matchAll(
        /<xhtml:link\b[^>]*href="([^"]+)"/g,
    )) {
        if (!locations.has(alternate[1]))
            throw new Error(
                `Sitemap alternate is not an indexable page: ${alternate[1]}`,
            );
    }
    if (!entry.includes('hreflang='))
        throw new Error('Missing sitemap language links');
}
for (const [file, html] of htmlByFile) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const locale = html.match(/<html\b[^>]*lang="([^"]+)"/)?.[1];
    if (!canonical || !locale)
        throw new Error(`${file}: missing canonical or language`);
    const graph = assertStructuredData(html, {
        canonical,
        locale,
        website: new URL(withBase('/', site.base), site.url).href,
        home: file === 'dist/index.html',
        // Later blog overview pages such as /blog/2/ share the article URL shape.
        article:
            /\/blog\/[^/]+\/$/.test(new URL(canonical).pathname) &&
            !html.includes('ss-blog-index'),
        noindex: html.includes('name="robots" content="noindex, follow"'),
        breadcrumbs: [
            ...(
                html.match(/<nav class="ss-breadcrumbs[\s\S]*?<\/nav>/)?.[0] ??
                ''
            ).matchAll(/<a href="([^"]+)"/g),
        ].map((match) => new URL(match[1]!, canonical).href),
    });
    for (const node of graph) {
        if (node['@type'] === 'BlogPosting') emittedFile(String(node.image));
    }
    if (
        !html.includes(
            `<link rel="describedby" href="${llmsUrl}" type="text/markdown"`,
        )
    )
        throw new Error(`${file}: missing llms.txt discovery link`);
    assertSafeNewTabLinks(html, file);
    const route = file.slice('dist/'.length).replace(/index\.html$/, '');
    const pageUrl = new URL(withBase(`/${route}`, site.base), site.url);
    for (const match of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
        const target = new URL(match[1]!.replaceAll('&amp;', '&'), pageUrl);
        if (
            !['http:', 'https:'].includes(target.protocol) ||
            target.origin !== pageUrl.origin
        )
            continue;
        if (!target.pathname.startsWith(site.base)) {
            // Explicit production URLs may intentionally point outside a demo deployment.
            if (/^https?:\/\//i.test(match[1]!)) continue;
            throw new Error(
                `${file}: link misses deployment base: ${match[1]}`,
            );
        }
        const relativeTarget = decodeURIComponent(
            target.pathname.slice(site.base.length),
        );
        if (relativeTarget.split('/').includes('..'))
            throw new Error(`${file}: invalid link target: ${match[1]}`);
        let targetFile = join('dist', relativeTarget);
        if (existsSync(targetFile) && statSync(targetFile).isDirectory())
            targetFile = join(targetFile, 'index.html');
        if (!existsSync(targetFile))
            throw new Error(`${file}: missing internal target: ${match[1]}`);
        if (target.hash && targetFile.endsWith('.html')) {
            const targetHtml =
                htmlByFile.get(targetFile) ?? readFileSync(targetFile, 'utf8');
            const ids = new Set(
                [...targetHtml.matchAll(/\sid="([^"]+)"/g)].map((id) => id[1]),
            );
            if (!ids.has(decodeURIComponent(target.hash.slice(1))))
                throw new Error(`${file}: missing fragment: ${match[1]}`);
        }
    }
}
console.log(
    'Built pages, metadata, sitemap, base-prefixed links, and new-tab link security verified.',
);
