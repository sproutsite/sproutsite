import { siteTheme, type SproutsiteTheme } from 'sproutsite/themes';

// site.yaml selects the official theme. Contributors can preview the demo in
// another one with `SPROUTSITE_THEME=minimal npm run dev` or compare all three
// with `npm run preview:themes`; the published website uses site.yaml.

/** Website-owned presentation; other components and styles remain inherited. */
export default {
    name: 'sproutsite-website',
    extends: siteTheme,
    components: {
        Header: new URL('../../components/Header.astro', import.meta.url),
        Footer: new URL('../../components/Footer.astro', import.meta.url),
    },
} satisfies SproutsiteTheme;
