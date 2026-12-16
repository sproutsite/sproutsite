import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { resolve } from 'node:path';
import { contentHref, withBase } from './urls.js';
import { isPublicFile } from './public-files.js';
import type { SiteConfig } from './types.js';

export function remarkContentLinks(site: SiteConfig) {
    return (tree: Root, file: { path?: string }) => {
        const locale =
            site.i18n.locales.find((language) =>
                ['md', 'mdx'].some((extension) =>
                    file.path?.endsWith(`.${language}.${extension}`),
                ),
            ) ??
            (site.i18n.locales.includes('en') ? 'en' : site.i18n.defaultLocale);
        const documentSite = { ...site, i18n: { ...site.i18n, locale } };
        const publicDirectory = resolve(process.cwd(), 'public');
        visit(tree, 'link', (node) => {
            // Public files such as downloads keep their path in every locale.
            node.url =
                node.url.startsWith('/') &&
                !node.url.startsWith('//') &&
                isPublicFile(publicDirectory, node.url)
                    ? withBase(node.url, site.base)
                    : contentHref(node.url, documentSite);
        });
    };
}
