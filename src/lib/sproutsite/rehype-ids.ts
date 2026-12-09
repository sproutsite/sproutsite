import { readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Root } from 'hast';
import { visit } from 'unist-util-visit';
import { headingIdPrefixes } from './heading-ids.js';

function siblingsOf(path: string | undefined): string[] {
    if (!path) return [];
    try {
        return readdirSync(dirname(path));
    } catch {
        return [];
    }
}

/**
 * Prefixes Astro-generated heading IDs with the section name, avoiding
 * collisions across composed documents. The prefix omits the section number
 * (`dividers-…` for `08-dividers.mdx`), so reordering sections keeps links.
 * The previous numbered ID (`08-dividers-…`) stays reachable through an empty
 * alias element at the start of the heading.
 */
export function rehypeUniqueHeadingIds() {
    return (tree: Root, file: { path?: string }) => {
        const { stable, legacy } = headingIdPrefixes(
            file.path ?? 'content',
            siblingsOf(file.path),
        );
        visit(tree, 'element', (node) => {
            if (
                !/^h[1-6]$/.test(node.tagName) ||
                typeof node.properties.id !== 'string'
            )
                return;
            const slug = node.properties.id;
            node.properties.id = `${stable}-${slug}`;
            if (legacy !== stable)
                node.children.unshift({
                    type: 'element',
                    tagName: 'span',
                    properties: {
                        id: `${legacy}-${slug}`,
                        dataHeadingAlias: '',
                    },
                    children: [],
                });
        });
    };
}
