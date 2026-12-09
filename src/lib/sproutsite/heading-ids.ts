import { basename } from 'node:path';
import { localeOf, logicalId } from './locales.js';

const sectionName = /^\d{2,}-(.+)$/;

/** File name without `.md`/`.mdx`, with the locale suffix kept (`01-guide.de`). */
function stem(file: string): string {
    return basename(file).replace(/\.(?:md|mdx)$/, '');
}

/** Section file name without number and locale suffix, such as `guide` for `01-guide.de.mdx`. */
export function sectionKey(file: string): string {
    const name = logicalId(stem(file));
    return name.match(sectionName)?.[1] ?? name;
}

/**
 * Heading ID prefixes of one content file.
 *
 * `stable` omits the section number, so reordering sections keeps anchors
 * and MCP section IDs. When two sections of the same page and language share
 * a name (`02-icons` and `05-icons`), both keep the numbered prefix.
 * `legacy` is the numbered prefix used before 0.6.4 (`01-guide-de`); headings
 * keep it as an alias so existing links still work.
 */
export function headingIdPrefixes(
    file: string,
    siblings: readonly string[],
): { stable: string; legacy: string; collision: boolean } {
    const legacy = stem(file).replace(/[^a-zA-Z0-9-]/g, '-');
    const own = stem(file);
    if (!sectionName.test(logicalId(own)))
        return { stable: legacy, legacy, collision: false };
    const locale = localeOf(own);
    const key = sectionKey(file);
    const collision = siblings.some((sibling) => {
        const other = stem(sibling);
        return (
            other !== own &&
            /\.(?:md|mdx)$/.test(sibling) &&
            sectionName.test(logicalId(other)) &&
            localeOf(other) === locale &&
            sectionKey(sibling) === key
        );
    });
    return {
        stable: collision ? legacy : key.replace(/[^a-zA-Z0-9-]/g, '-'),
        legacy,
        collision,
    };
}
