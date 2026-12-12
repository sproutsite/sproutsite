import {
    defaultTheme,
    immersiveTheme,
    minimalTheme,
    type SproutsiteTheme,
} from 'sproutsite/themes';

// Contributors can preview the demo in another official theme, for example
// `SPROUTSITE_THEME=minimal npm run dev`. The published website uses Default.
const officialThemes: Record<string, SproutsiteTheme> = {
    default: defaultTheme,
    minimal: minimalTheme,
    immersive: immersiveTheme,
};
const selected = process.env.SPROUTSITE_THEME ?? 'default';
const base = officialThemes[selected];
if (!base)
    throw new Error(
        `SPROUTSITE_THEME must be one of ${Object.keys(officialThemes).join(', ')}; received ${selected}.`,
    );

/** Website-owned presentation; other components and styles remain inherited. */
export default {
    name: 'sproutsite-website',
    extends: base,
    components: {
        Header: new URL('../../components/Header.astro', import.meta.url),
        Footer: new URL('../../components/Footer.astro', import.meta.url),
    },
} satisfies SproutsiteTheme;
