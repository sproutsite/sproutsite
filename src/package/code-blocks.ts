import type {
    AstroExpressiveCodeOptions,
    ExpressiveCodePlugin,
} from 'astro-expressive-code';
import { localeOf } from '../lib/sproutsite/locales.js';

/**
 * Keeps scrollable code blocks keyboard-focusable without turning them into
 * landmarks. Expressive Code's browser script adds `role="region"` only to
 * blocks without a `tabindex`; an unnamed region per block would produce
 * duplicate, unlabeled landmarks. Astro's built-in Shiki output used the same
 * `tabindex="0"`, and the script still removes it from blocks that fit.
 */
const focusableCodeBlocks: ExpressiveCodePlugin = {
    name: 'sproutsite/focusable-code-blocks',
    hooks: {
        postprocessRenderedBlock: ({ renderData }) => {
            const stack = [renderData.blockAst];
            while (stack.length > 0) {
                const node = stack.pop();
                if (!node || node.type !== 'element') continue;
                if (node.tagName === 'pre') {
                    node.properties.tabIndex = 0;
                    return;
                }
                stack.push(
                    ...node.children.filter(
                        (child) => child.type === 'element',
                    ),
                );
            }
        },
    },
};

/**
 * Code block rendering for Markdown and MDX content.
 *
 * Expressive Code adds a copy button to every block, an optional `title`
 * frame, terminal frames for shell languages, line markers and opt-in word
 * wrapping with the `wrap` meta flag. A high-contrast theme on a primary-blue
 * background keeps comments readable.
 */
export const codeBlockOptions = {
    themes: ['github-dark-high-contrast'],
    useDarkModeMediaQuery: false,
    // Copy-button labels follow the content file: `.de` files are German,
    // unsuffixed files English, as for all Sproutsite content.
    getBlockLocale: ({ file }) => localeOf(file.path.replace(/\.mdx?$/, '')),
    plugins: [focusableCodeBlocks],
    // A darker shade of the primary button color instead of the theme's
    // near-black. The exact primary (#134b70) would leave keywords (#ff9492)
    // at 4.37:1; this shade keeps every token color at 5.2:1 or more.
    styleOverrides: {
        codeBackground: '#0f3f5f',
        borderColor: '#0f3f5f',
        frames: {
            editorBackground: '#0f3f5f',
            terminalBackground: '#0f3f5f',
            editorTabBarBackground: '#0c3450',
            editorActiveTabBackground: '#0f3f5f',
            editorActiveTabIndicatorTopColor: '#20d5c1',
            editorActiveTabBorderColor: 'transparent',
            editorTabBarBorderColor: 'transparent',
            editorTabBarBorderBottomColor: '#0c3450',
            terminalTitlebarBackground: '#0c3450',
            terminalTitlebarBorderBottomColor: '#0c3450',
            frameBoxShadowCssValue: 'none',
        },
        borderRadius: 'var(--radius-box)',
        codeFontFamily: 'var(--font-mono, ui-monospace, monospace)',
        uiFontFamily: 'var(--font-sans)',
    },
} satisfies AstroExpressiveCodeOptions;
