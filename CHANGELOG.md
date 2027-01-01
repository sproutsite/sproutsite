# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `CallToAction` closes a page with a highlighted box: the heading and a short text as Markdown content, a main button from `href` and `label`, and an optional outlined second button from `secondaryHref` and `secondaryLabel`. `tone="brand"` (the default) uses the theme's dark brand surface, `tone="muted"` a light surface with a border. Both button targets are link-checked during the build. The new Showcase page `/showcase/call-to-action/` (`/de/showcase/handlungsaufruf/`) shows both variants with code. Independent themes may omit the new optional `CallToAction` slot; Sproutsite then uses its own component.
- `LogoStrip` with `LogoStripItem` entries shows customer or partner logos in one row at a shared height (`size` `sm`, `md` or `lg`), keeping each logo's proportions and wrapping on narrow screens. `name` is required and becomes the alternative text; `href` optionally links a logo and is link-checked during the build. `grayscale` mutes all logos, and linked logos regain their colors on hover and keyboard focus. The new Showcase page `/showcase/logo-strip/` (`/de/showcase/logoleiste/`) shows the variants with neutral example logos. Independent themes may omit the new optional `LogoStrip` and `LogoStripItem` slots.
- `Carousel` accepts `layout="center"`: the current picture is shown large in the middle, with smaller, dimmed neighbors on both sides. Swiping, the arrow buttons, autoplay, the keyboard and the enlarged view keep working; a click or keyboard focus on a neighbor brings it to the middle first. The default `layout="row"` is unchanged, and `columns` applies only to it. The Showcase page `/showcase/carousel/` shows the new layout.

## [0.8.25] - 2027-01-01

### Added

- `blog.loadMore` in `site.yaml` shows the blog overview with a button instead of pages: a whole number from 1 to 100 shows that many articles at first and adds as many per click, such as “Show 9 more articles”, until every article is visible; `off` (the default) shows all at once. Every article stays in the HTML of `/blog/`, so search engines and visitors without JavaScript see all of them. After a click, focus moves to the first new article and screen readers announce the added count; the back button restores the visible articles. `blog.pagination` and `blog.loadMore` exclude each other: when both are set to a number in the merged configuration of a language, the build stops and names the file.

### Fixed

- Blog pagination: on screens narrower than 640 px, “Previous” and “Next” show only their arrow, so the navigation stays on one row instead of wrapping “Next” onto a second line on websites with wider buttons. Screen readers still announce the labels, and every link keeps a 44 × 44 px target.

### Changed

- The Sproutsite `NOTICE` and the starter assets' `NOTICE.txt` name the copyright years 2026–2027.

## [0.8.24] - 2027-01-01

### Added

- `blog.pagination` in `site.yaml` splits the blog overview into pages: `off` (the default) keeps every article on one page, a whole number from 1 to 100 sets the articles per page. The first page stays at `/blog/`, later pages follow as `/blog/2/`, `/blog/3/` and so on, each with its own canonical URL, sitemap entry and a title ending in “Page 2 of 3”. A navigation below the articles links the pages. The build stops when an article slug such as `2` would take the address of an overview page. Independent themes with their own `BlogIndex` receive the current page's articles and the new optional `pagination` and `breadcrumbs` props.

## [0.8.23] - 2026-12-31

### Fixed

- Minimal: the hero tagline below the buttons reaches about 5:1 contrast on the sage-green hero instead of 4.1:1, so it passes WCAG AA. The other themes are unchanged.

## [0.8.22] - 2026-12-31

### Added

- Tech, a sixth official theme for software, SaaS products and open-source projects, and the only one with a dark page: violet and cyan on near black, a centered hero with a fading line grid and a violet and a cyan glow, a gradient on the highlighted title word, the hero photo in a window frame, monospace eyebrows and figures, violet-to-cyan buttons and dark cards with thin borders. It brings its own lighter status colors for info, success, warning and error, so alerts stay readable on the dark page. Select it with `theme: tech` in `site.yaml`, `SPROUTSITE_THEME=tech` or `techTheme` from `sproutsite/themes`. This is its first version, and later releases may refine how components look on Tech websites.

### Fixed

- Inline code in a `ContentTable`, such as a descriptor or prop name, stays on one line instead of breaking in the middle of a word. The table scrolls sideways on narrow screens instead.
- Feature cards (`layout="card"`) with `backgroundColor` and Accordion items with `surfaceColor` or `openSurfaceColor` choose readable text for that surface: dark text on light colors, white text on dark colors. Before, text and Markdown answers kept the page's text color, which was unreadable on dark surfaces. Light surfaces in the existing themes look unchanged.

## [0.8.21] - 2026-12-31

### Added

- Studio, a fifth official theme for architecture offices, agencies and creative work: near black on white with a vermilion accent, a light hero with a dot grid and a soft vermilion glow, very large and tightly set titles, the hero photo shown as a large image below the title, square corners, cards made of a line instead of a box, and more space between sections. Select it with `theme: studio` in `site.yaml` or `SPROUTSITE_THEME=studio`. This is its first version: stats, tables, tabs, accordions and some other components still use the shared look, and later releases will refine them, which changes how they look on Studio websites.

## [0.8.20] - 2026-12-30

### Changed

- Minimal: the footer is sage green like the hero instead of white, with light text and the logo's on-dark variant (`srcOnDark`). The decorative footer image stays hidden.

## [0.8.19] - 2026-12-30

### Added

- Warm, a fourth official theme for crafts and local businesses: brick red and olive on cream, rounded Nunito headings, larger buttons and form fields, eyebrows shown as small pills, soft rounded cards and photos in the hero and footer tinted in the palette. Select it with `theme: warm` in `src/content/site.yaml` or import `warmTheme` from `sproutsite/themes`. Its default palette passes the same contrast checks as the other themes.
- `ColorSwatch` shows a color next to its hex value inside text, list items and table cells: a small dot by default, or with `fill` a label in the color itself with black or white text, whichever has more contrast. An optional `label` adds a name such as `Navy`; `hideValue` hides the hex value visually, keeping it for screen readers and as a tooltip, so a dot can stand alone, and a filled swatch then needs a `label`. Independent themes without the component fall back to the base version.
- `Tabs` accepts `surface="inherit"`: the tab group drops its light box in brand sections and takes the section's background and text color, including tab labels, the active marker, the focus ring and the panel border. The default `surface="box"` keeps the current look.

## [0.8.18] - 2026-12-30

### Added

- `ContactCard` shows a business's address, phone number, email and opening hours in one card: `<ContactCard title="…" address="Street 1, 01067 Town" phone="+49 351 1234567" email="hello@example.com">` with one `<OpeningTime days="Monday to Friday" hours="8:00–17:00" />` per row. Commas in the address start new lines, phone and email become `tel:` and `mailto:` links, and an optional `note` adds a line below the opening hours. The Showcase page `/showcase/contact-cards/` shows examples, including a card next to a map, and Storybook shows the components under Molecules/ContactCard.

### Fixed

- Independent themes (without `extends` and without `...defaultTheme.components`) that were complete before 0.8.16 build again. Since 0.8.16 they stopped with “Theme … is missing component VideoEmbed” and, since 0.8.17, `EmbedConsent`, even when the website used neither. `VideoEmbed`, `EmbedConsent`, `ContactCard` and `OpeningTime` are now optional theme entries, like `SelectPanels`: when a theme leaves one out, Sproutsite uses the base version without styles and the build warns with the names. Components added in patch releases stay optional from now on; the custom-theme guide lists required and optional entries separately.

## [0.8.17] - 2026-12-30

### Added

- `EmbedConsent` lists the map and video services a visitor's browser loads automatically after “Always load”, with the date each choice expires, and withdraws all of them with one button. Place `<EmbedConsent />` in your privacy policy where you describe embedded content; it has no props.

## [0.8.16] - 2026-12-30

### Added

- `VideoEmbed` embeds a YouTube video in MDX: `<VideoEmbed provider="youtube" id="37aEF6uFIPs" title="…" image={poster} />`. Like `MapEmbed`, it shows a placeholder with your own local preview image, a notice and a link to YouTube; nothing is requested from YouTube until the visitor clicks “Play video”. The click loads the player from `youtube-nocookie.com` and starts the video. “Always load YouTube” is stored per website for 180 days and can be withdrawn below the video. `start={90}` starts at a given second. The Showcase page `/showcase/videos/` shows examples, and Storybook shows the component under Molecules/VideoEmbed.

## [0.8.15] - 2026-12-29

### Added

- The `contact` variant of `Form` contains a hidden honeypot field named `website`. Visitors, keyboard users and screen readers never reach it; spam bots that fill it are answered as usual by the Sproutsite API, which then sends no email (sproutsite-api 0.1.11 or later). Other endpoints receive the field as an empty value and can ignore it.

## [0.8.14] - 2026-12-29

### Fixed

- The browser’s back button or gesture closes an enlarged picture of `ContentImage zoom`, `Gallery` or `Carousel` instead of leaving the page. Closing the picture with the close button, Esc or a swipe removes that step again, so the next back step still leaves the page.

## [0.8.13] - 2026-12-28

### Fixed

- MDX sections accept relative image imports that go up more than one directory, such as `import team from '../../_assets/team.png';`. Before, only `./` or a single `../` passed the check, while Markdown sections already accepted such paths.

## [0.8.12] - 2026-12-28

### Added

- Redirects in `src/content/redirects.yaml` accept an optional `status` of `302` or `307` for temporary redirects and `308` for permanent redirects that keep the request method, next to the default `301`. `npm run dev` and the generated Nginx and Apache rules use the chosen status. Other values stop the build with the list of allowed statuses.
- Optional `noindex: true` in `page.yaml` keeps a page out of search results, for example a thank-you or campaign page. The page renders `<meta name="robots" content="noindex, follow">`, has no structured data, and is left out of `sitemap.xml` and of the language links of its translations. Set it in each language file; omitting it keeps the current behavior. Values other than `true` or `false` stop `npm run check`.

### Fixed

- `MapEmbed provider="google"` without `GOOGLE_MAPS_EMBED_KEY` no longer offers a load button in the dev preview and in component-only builds such as Storybook. The placeholder previously loaded Google's error page, also when a visitor had chosen to always load Google Maps. It now shows only the title, the address, the note that the key is missing and the link to Google Maps, and requests nothing from Google. Website builds still stop without the key.
- MDX sections may import any combination of Sproutsite components in one statement and in any order, for example `import { Card, CardActions, Column, Columns } from 'sproutsite/components';`. `npm run check` previously rejected combinations outside a few fixed groups with a generic error, although the same components in separate imports passed. Renamed imports, namespace imports and unknown names are still rejected; the message now lists the supported components.

## [0.8.11] - 2026-12-28

### Added

- `Feature` accepts optional `href` and `linkLabel` for a link below the description; both must be set together. In `layout="card"` the link sits at the bottom of the card, so the links of cards in one row line up. Internal links show an arrow, external links follow the `links.external` settings. `npm run check` validates the target like any internal link. The Showcase example is at `/showcase/features/`.

### Changed

- The Sproutsite icon in the footer's “Built with Sproutsite” note uses the final four-module logo design. Your own logo and favicons are unaffected.

### Fixed

- `MapEmbed` no longer stops component-only builds such as the Storybook build of this repository when `.env` has no `GOOGLE_MAPS_EMBED_KEY`; they show the placeholder instead. Website builds still require the key.
- Links in pages and sections may now point to the blog overview `/blog/` and to blog articles such as `/blog/project-foundation/`. `npm run check` previously rejected them with “internal link target does not exist”. Fragment links to blog pages are still not supported.

## [0.8.10] - 2026-12-27

### Added

- `MapEmbed` shows a location with `provider="openstreetmap"` (needs `lat` and `lon`) or `provider="google"` (needs `address` or `lat` and `lon`). Nothing is requested from the map service until a visitor clicks “Load map”; the placeholder shows the `title`, the optional `address`, a notice on what loading transfers, a link to the privacy policy (`privacyPolicy`, otherwise `statistics.privacyPolicy`) and a link that opens the place on the map service's website. “Always load” is stored in the browser for 180 days, separately for each service, and can be withdrawn below the loaded map. Optional `zoom`, `aspect` (`landscape`, `square`, `portrait`) and a local preview `image`. Google Maps needs `GOOGLE_MAPS_EMBED_KEY` in `.env`; builds stop without it, the dev preview shows a note. The Showcase example is at `/showcase/maps/`.

## [0.8.9] - 2026-12-26

### Added

- `Carousel` with `CarouselImage` children shows 2 to 24 local images in one row that visitors swipe through on phones or move with arrow buttons. `columns` sets 1, 2 or 3 visible images from 48rem, `aspect` the crop, `label` the accessible name. It advances on its own only with `autoplay={3}` to `{30}` seconds, which adds a progress bar and a pause button, waits while the pointer or the focus is inside, stops once a visitor uses the carousel and never starts with reduced motion. The carousel shows captions below the images and opens each image in the same enlarged view as `Gallery`. Without JavaScript the row still scrolls.

## [0.8.8] - 2026-12-24

### Added

- `ContentImage` accepts `zoom`: a click, tap or Enter opens the image enlarged. On phones the view fills the screen edge to edge, and pinch or double-tap zooms in up to the original resolution. Esc, the close button or a swipe down closes it, and the focus returns to the image. Sproutsite generates large WebP versions up to the original width; without JavaScript, the image links to the large file.
- `Gallery` with `GalleryImage` children shows 2 to 48 local images in a grid: two columns on phones, `columns={2}`, `{3}` (default) or `{4}` from 48rem, and previews cropped by `aspect` (`square`, `landscape` or `portrait`). Every picture opens in the same enlarged view, with previous and next by button, arrow key or swipe, and an optional `caption`. The Showcase example is at `/showcase/gallery/`.
- The enlarged view uses the new dependency `photoswipe` (MIT). Its JavaScript is added only to pages that use these components, and the larger part loads only when a visitor opens the first image. Its CSS (about 1.5 KB compressed) is part of the shared stylesheet.

## [0.8.7] - 2026-12-22

### Added

- `hero.md` accepts `image` and `imageAlt` to show a content image beside the hero text. From a width of 64rem, the image sits to the right of the text; on smaller screens, it follows below. Astro optimizes the relative local image. Both fields must be set together. The hero receives the class `ss-hero--split`; websites can adjust the image with `--ss-hero-split-ratio` and `--ss-hero-split-radius`. The Showcase example is at `/showcase/heroes/image/`.

### Fixed

- The language switcher's accessible name now starts with the visible language code, for example “EN, Choose language”, so speech-input users can activate it by what they see (WCAG 2.5.3 Label in Name).

## [0.8.6] - 2026-12-20

### Changed

- A contact `Form` with `response="inline"` is cleared after a successful submission, so a visitor does not send the same message twice by accident. After an error, the input stays in place. The image, store and lookup variants keep their input.

## [0.8.5] - 2026-12-20

### Added

- Optional `LEGAL_PHONE` in `.env` for `LegalIdentity`. Write it with `+` and the country code, for example `+49 351 1234567`. The contact and controller cards show it as a phone link, and `<LegalIdentity part="phone" />` inserts the link on its own. Without the key, nothing changes.

### Changed

- The contact card of `LegalIdentity` lists email, phone and LinkedIn as full-width link rows with an icon, a small label and the value. Each row is one link target with a hover background. The postal address card is unchanged.

## [0.8.4] - 2026-12-19

### Added

- The optional `colors.consent` group in `site.yaml` gives the statistics consent banner its own `background`, `backgroundEnd` and `content` colors. Omitted fields keep following `colors.brand`, so websites without the group look unchanged. An omitted `backgroundEnd` continues `consent.background` as a solid color. The build checks that the text color reaches 4.5:1 against both background colors, and the outline of the decline button follows the text color. The new documentation page `/documentation/getting-started/your-website/cookie-banner/` collects the consent setup, which moved there from Website settings, and the color options.
- The statistics consent banner includes Matomo: a service with `provider: matomo`, `url` and `siteId` replaces the local adapter file. After consent it records the page view, downloads, outbound links and searches from the website search; on withdrawal it stops measuring and deletes the Matomo cookies. Optional `cookies: false` measures without cookies, `excludedQueryParams` removes URL parameters such as campaign IDs from recorded addresses, and `scriptUrl` loads `matomo.js` from a different address. Local adapters registered with `entry` keep working. To switch, keep the service's `id` and `name` so visitors keep their saved choice, then delete the adapter file. Converting the Matomo snippet into an own adapter is now documented on `/documentation/getting-started/your-website/cookie-banner/custom-script/`.
- The optional `statistics` block in `site.yaml` configures the statistics consent banner without code: `privacyPolicy`, `services`, and optionally `description`, `revision` (default `1`) and `enabled`. A language file such as `site.de.yaml` may set its own `privacyPolicy` and `description`; `services`, `revision` and `enabled` are shared. A service without `provider` loads `src/site-scripts/consent/<id>.ts`, so a custom adapter needs no `entry` path.
- Optional `src/content/site.local.yaml` overlays `site.yaml`, and `site.<locale>.local.yaml` overlays the matching language file, with the same inheritance rules. Keep values out of the repository there, for example analytics IDs, and add both to `.gitignore`; websites build unchanged without them. The starter `.gitignore` lists both files.
- `<PrivacyInfrastructure part="matomo-host" />` inserts the host of the built-in Matomo service from `statistics` in `site.yaml` or `site.local.yaml`, so the privacy policy names the server the banner actually loads. Without such a service it shows a marked example host; builds stop or warn as for missing hosting details, depending on `legalPlaceholders`.

### Deprecated

- `statisticsConsent` in `createSproutsiteConfig()` still works but prints a build warning; a future minor release removes it. Move the same values into a `statistics` block in `site.yaml`: `revision` and `services` stay unchanged, a per-language `privacyPolicy` or `description` goes into each language file, and a service with `entry` can drop it when its file is named `src/site-scripts/consent/<id>.ts`. Configuring both stops the build.

### Fixed

- The statistics consent banner keeps the labels of its two buttons on one line. Both buttons share a row when their labels fit and otherwise each take a full row, so themes with wider button padding no longer wrap "Statistik erlauben" onto two lines on desktop. On 320-pixel-wide phones the labels also stay on one line.

## [0.8.3] - 2026-12-19

### Added

- `Pricing` and `PricingPlan` show one to four packages side by side, each with a name, a price, an optional period and description, the included services as a Markdown list with checkmarks, and an optional action button. `featured` frames one recommended plan, `badge` adds a short label, and `color` on `Pricing` sets the checkmarks and the featured frame. Import them with `import { Pricing, PricingPlan } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/pricing/`.

### Fixed

- Websites that use a Lucide icon name renamed in `@lucide/astro` 1.94 build again. A fresh install could receive the newer Lucide version within Sproutsite's dependency range, and `Icon` (also used by `icon` props such as on `SelectPanel`, `Step` or `Feature`) then stopped the build with "unknown Lucide name", for example for `Bike`. Nineteen such names, including `Bike`, `Accessibility`, `PersonStanding`, `Link2` and `Unlink`, now render their renamed icons. The build warns once per name and page with the replacement, for example `PersonCycling` for `Bike`. Replace these names soon; a future breaking release may remove them.

## [0.8.2] - 2026-12-17

### Added

- `Steps` and `Step` MDX components show a process such as an order or onboarding as a numbered list with markers, a connecting line, short titles and optional Markdown descriptions. `layout="horizontal"` (default) places the steps side by side once the content area is at least 40rem wide and stacks them below; `layout="vertical"` always stacks them. `color` accepts a semantic theme color or a CSS hex color, and `icon` on a step replaces its number with a Lucide icon. Import them with `import { Steps, Step } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/steps/`.
- `Stats` and `Stat` MDX components show a few large figures, such as years in business or response times, with a label, an optional description and an optional Lucide icon. The figures form a description list. `layout="horizontal"` (default) places them side by side once the content area is at least 40rem wide and stacks them below; `layout="vertical"` always stacks them. `variant` is `box` (default, framed white surface) or `plain`, and `color` accepts a semantic theme color or a CSS hex color for values and icons. Import them with `import { Stats, Stat } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/stats/`.
- `Timeline` and `TimelineItem` MDX components show events in time order, such as a company history or a project schedule, as an ordered list with a date, a short title and an optional Markdown description per entry. `layout="compact"` (default) keeps the line at the start edge; `layout="alternate"` places entries on both sides of a center line once the content area is at least 48rem wide. `variant` is `plain` (default) or `box`, `color` accepts a semantic theme color or a CSS hex color, and `icon` on an entry shows a Lucide icon in a larger marker. Import them with `import { Timeline, TimelineItem } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/timeline/`.
- `Avatar` shows an imported local portrait or the initials of a name, in four sizes, as a circle or with rounded corners, and with a semantic or hex color behind the initials. Screen readers announce the name; `decorative` hides it when the name is written beside it. `TeamMember` combines an avatar with the name as a heading (`headingLevel`, default 3), a role and an optional Markdown text, in a `vertical` or `horizontal` layout and as `box` or `plain`. Import them with `import { Avatar } from 'sproutsite/components';` and `import { TeamMember } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/avatars/`.
- `Testimonial` shows a customer quote with the person's name, an optional role and a portrait or initials, marked up as a `blockquote` in a `figure` with the person as caption. `layout="card"` (default) frames a compact quote for columns; `layout="featured"` shows one large centered quote. `color` sets the quote mark and the initials surface. Import it with `import { Testimonial } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/testimonials/`.
- `Mockup` shows an imported local screenshot in a drawn frame: `type="browser"` (default) with an address bar whose text is set with the decorative `url`, `type="phone"` in a smartphone frame, or `type="window"` as a plain program window. `image` and a meaningful `imageAlt` are required. Import it with `import { Mockup } from 'sproutsite/components';`. Examples are on the new Showcase page `/showcase/mockups/`.

### Fixed

- Card action buttons with a label that wraps onto two lines, for example on narrow cards or with longer German labels, now grow with the text and use tight line spacing. Before, the text overflowed the fixed button height with wide gaps between the lines.

## [0.8.1] - 2026-12-17

### Added

- Internal links in Markdown and MDX content may point to an existing file in the website's `public/` directory, for example `[PNG](/brand/logo.png)` for a download. The link keeps its path in every language and receives the deployment base path; a missing file still stops the build.

### Changed

- New Sproutsite logo: a faceted symbol of four rounded modules (amber, a green leaf, navy and aqua) with the name in Figtree ExtraBold and “site” in aqua. The theme's logo SVGs, favicons, app icons, the “Built with Sproutsite” mark and the social card are regenerated. The footer mark switches to the new `icon-dark.svg` on dark footers, so all four modules stay visible; new `--color-brand-amber`, `--color-brand-amber-light`, `--color-brand-leaf`, `--color-brand-leaf-light`, `--color-brand-aqua` and `--color-brand-navy-light` tokens hold its colors. Existing brand tokens keep their values. Websites keep their own logo and icons; with `footer.builtWith` enabled, the footer mark shows the new symbol.

### Fixed

- In the mobile header, a wide logo that includes the name now shrinks to fit next to the search, language and menu buttons instead of making the page scroll sideways on narrow screens.
- The cookie and statistics dialog shows a small square mark. With a wide logo that includes the name, it now uses the configured favicon instead of shrinking the logo until it is unreadable.

## [0.8.0] - 2026-12-16

### Changed

- The feed area below the blog article list is now set with `blog.subscribe` in `site.yaml`: `off` shows nothing, `simple` shows the small “Subscribe via RSS” link from before 0.7.8, and `full` shows the subscribe box from 0.7.8. **Without the field, the overview shows no feed area.** To keep it, add `subscribe: simple` or `subscribe: full` under `blog`. The feed itself and its link in the HTML head are always generated. `blog.hero` and `blog.articles` may now be omitted individually, so `blog:` can hold only `subscribe`.

### Fixed

- Header links and menu labels with keyboard focus kept their white text but received daisyUI's light focus background, so the label was almost invisible on the dark header, and the focus ring was drawn in the dark text color. Focused header entries now use the light hover tint and the same focus ring color as the language selection.

## [0.7.8] - 2026-12-16

### Changed

- Below the article list, the blog overview now shows a short box instead of the plain “Subscribe via RSS” link: one sentence on what a feed reader does, the feed address with a button that copies it, and a link to the feed. Browsers show the feed itself as raw XML, and Chrome no longer supports XSLT stylesheets for feeds, so the overview explains the next step instead. The box uses new theme messages in English and German. The `ss-blog-index__feed` class now marks the whole box instead of the paragraph with the link; check website CSS that targets it.

## [0.7.7] - 2026-12-15

### Added

- `header.links` accepts `type: menu` with a `label`, an optional `icon` and one to ten `links`. The entry opens a dropdown list styled like the language selection; in the mobile menu, the list opens in place. Its label is marked as active while a page from the list is open. Use it to group related pages when the header has more links than fit on one line.

## [0.7.6] - 2026-12-15

### Added

- With `breadcrumbs.enabled: true`, every page that shows breadcrumbs also describes the trail as `BreadcrumbList` JSON-LD, linked from its `WebPage`. The list holds the same parent pages and labels as the visible trail and ends with the current page. Pages without a visible trail get no breadcrumb markup. Google shows such breadcrumbs in desktop search results.

### Fixed

- Footer links and credits that wrap onto a second line no longer start or end a line with a `·` separator. On desktop, the credits keep their own line beside the links; on narrow screens, links are spaced without separators. The footer language switcher no longer has its own separator.
- Long inline code in page content, such as a file path, wraps on narrow screens instead of widening the page.

## [0.7.5] - 2026-12-14

### Added

- `createSproutsiteConfig({ legalPlaceholders: 'warn' })` lets builds complete while `.env` lacks `LegalIdentity` or `PrivacyInfrastructure` details. Pages then show marked example data with a visible note, and the build ends with a warning that lists them. The default `'error'` keeps stopping the build.
- `LegalIdentity` no longer requires `LEGAL_LINKEDIN`. Without it, the contact card shows no LinkedIn link.
- `SelectPanels` accepts `control="buttons"` to show one button per panel instead of the select field, for a few short options. `SelectPanel` accepts an optional Lucide `icon` shown in its button. The selected button is filled, marked with a check, and announced as pressed. Without `control`, groups keep the select field.
- `SelectPanels` accepts `framed` for a card frame around the group, `labelIcon` to show its label as a heading with an icon, `panelTitle` and `panelTitleIcon` for a shared heading above the selected panel, and `copy` with an optional `copyHint` for a button that copies the selected panel's code block.
- `SelectPanels` accepts `toggle`, the label of a switch below the control. Every panel then holds two `SelectPanelVariant` children; the switch shows the first or the second version in all panels and keeps its position when visitors choose another option. The copy button copies the version that is shown. The optional `toggleOff` sets a different switch label for the off position.
- `Icon` accepts hex colors such as `#b4234a` for `color` and `background`, in addition to the theme colors.
- A bulleted list item that starts with an `Icon` shows the icon instead of the bullet. Wrapped lines stay aligned, and items without an icon in the same list keep a bullet.

### Fixed

- The open list of the `SelectPanels` select field has a border and shadow, so it stands out from content behind it. The focus ring of the select field appears for keyboard focus only.
- Inside a `Column`, consecutive text blocks such as a paragraph and a list keep one gap instead of two, and a divider (`---`) sets the space on both sides alone. Dividers in running text use a 2rem gap instead of 3em.
- Links in `Feature` descriptions use the semibold weight of links in running text in every layout, not only in `card`.

## [0.7.4] - 2026-12-13

### Added

- Optional `theme` field in `src/content/site.yaml` (`default`, `minimal` or `immersive`) selects the official look without editing TypeScript. Theme descriptors opt in with `extends: siteTheme` from `sproutsite/themes`; a website without its own theme uses the field directly. Existing websites keep working unchanged: as long as `theme.ts` names an official theme directly, it decides, and a `theme` in `site.yaml` stops the build with a message instead of being ignored. The field is shared by all languages, and the dev server reminds you to restart when it changes. The environment variable `SPROUTSITE_THEME` overrides it for a single build or preview.

## [0.7.3] - 2026-12-13

### Added

- Breadcrumbs: set `breadcrumbs.enabled: true` in `site.yaml` to show the parent pages above the title of every page from the second level on, for example “Home › Services”. They are off by default. The optional `page.yaml` field `breadcrumb` sets a short label for long page titles. `Hero`, `PageTitle` and `BlogPost` accept the trail as the optional `breadcrumbs` prop, and `sproutsite/default-components` exports the `Breadcrumbs` component for custom themes.

## [0.7.2] - 2026-12-13

### Fixed

- Minimal: a filled primary button on a brand surface (hero or brand section) is now light with text in the primary color. Before, it had the same color as the surface and was hard to tell apart from the secondary button. With the Minimal palette, the button now stands out from the surface at more than 6:1.

## [0.7.1] - 2026-12-13

### Changed

- Minimal centers its heroes: eyebrow, title, claim, introduction and buttons sit in the middle, with the same text widths as before. This includes the blog overview, blog articles and error pages; the compact title of pages without `hero.md` stays left-aligned with the sections below. Default and Immersive keep left-aligned heroes.
- Immersive uses a slightly smaller hero title (at most 6.25rem instead of 7.5rem) and starts eyebrows with a double slash `//` instead of a short rule. Screen readers skip the slashes.

## [0.7.0] - 2026-12-12

### Added

- Two new official themes next to Default: **Minimal** (light surfaces, a solid header above the content, system fonts, flat cards, more white space; decorative hero and footer background images are not shown) and **Immersive** (tall heroes with the text at the bottom, bold Nunito headings, rounded cards; heroes without a background image get a brand-color gradient). Select one with `extends: minimalTheme` or `extends: immersiveTheme` from `sproutsite/themes` in `src/themes/website/theme.ts`. Content, URLs and `site.yaml` settings stay the same in every theme.
- Each official theme brings its own color palette: Default keeps navy and blue, Minimal uses sage green on warm off-white with a terracotta accent, and Immersive uses deep-sea petrol with coral and peach (background images are tinted to match). Colors set under `colors` in `site.yaml` replace only those roles in any theme, and the contrast check uses the selected theme's palette. Theme descriptors accept `colors: 'minimal'` and `colors: 'immersive'` in addition to `'default'` and `'none'`.

### Changed

- The official themes now share an internal base. Components, layouts and shared CSS moved from `src/themes/default/` to `src/themes/base/`; the Default theme keeps only its own look. Public imports (`sproutsite/themes`, `sproutsite/components`, `sproutsite/default-components`) and `defaultTheme.components` are unchanged, and Default looks the same. The stylesheet order is now base, selected theme, website styles; website CSS still loads last. Websites that reference package files directly, for example `node_modules/sproutsite/src/themes/default/…` in `styles` or a CSS `@import`, must change the path to `src/themes/base/…` or use the public exports.
- `typography` fields in `site.yaml` are optional without a fixed default: omitted values use the selected theme's fonts and weights (Default: EB Garamond at 500, as before). The rendered `data-heading-font` and `data-eyebrow-font` attributes and the inline weight variables are only set when the site configures them. Custom components that read `site.typography.headings.family` or `.weight` must handle `undefined`.

## [0.6.4] - 2026-12-10

### Added

- The default footer shows the Sproutsite icon and a “Built with Sproutsite” link to https://sproutsite.dev/ after the copyright and version. Set `footer.builtWith: false` in `site.yaml` to hide it. New starter websites contain `builtWith: true`, so the switch is easy to find.
- Websites with blog articles publish an RSS feed per language at `/blog/rss.xml` (other languages, for example, at `/de/blog/rss.xml`). It lists title, description, date and link of each article, newest first. Every page links to it in the HTML head, and the blog overview shows a “Subscribe via RSS” link below the article list. Websites without articles get no feed.

### Changed

- `footer.showVersion` now defaults to `false`, so websites no longer show the Sproutsite library version unless they ask for it. To keep the previous footer, set `footer.showVersion: true` and, if you do not want the new link, `footer.builtWith: false`.
- Heading IDs no longer contain the section number: `## Dividers between columns` in `08-dividers.mdx` gets `#dividers-dividers-between-columns`, so reordering or renumbering sections keeps links to them. German files no longer add `-de`. The previous numbered IDs stay reachable, so existing links keep working. If two sections of a page share a name without their number, both keep numbered IDs and the check prints a warning.

### Fixed

- Two builds of the same website now produce identical files. Cards with hover hints on badges number their hint IDs per page (`ss-card-hint-1`, `ss-card-hint-2`, …) instead of using random IDs.
- The hero claim balances its lines, so a single word no longer wraps alone on narrow screens.
- Blockquotes on German pages use German quotation marks („…“) instead of English ones.
- Content validation accepts links to headings in files that are checked later, such as another page's sections or a later section of the same page. Missing fragments are still reported.

## [0.6.3] - 2026-12-10

### Added

- Added `SelectPanels` and `SelectPanel` for switching between Markdown, code, and prompts with a styled select field. The optional `frameless` flag on `SelectPanel` removes the panel frame for content that has its own, such as code blocks. The bilingual Showcase includes examples and their MDX source.
- Code blocks in Markdown and MDX content now have a copy button, labeled in English or German to match the content file. Optional settings after the language add a header title (`title="astro.config.ts"`), wrap long lines (`wrap`), and mark lines (`{2}`, `ins={3}`, `del={4}`); shell languages appear in a terminal frame. Rendering uses [Expressive Code](https://expressive-code.com/) with the previous high-contrast syntax colors on a dark blue background instead of near-black. Existing content needs no changes. A new Showcase page shows the options with examples.

### Changed

- Cards use the slightly stronger border of form fields, matching the select field and panels of `SelectPanels`.
- Code blocks are rendered with Expressive Code markup instead of Astro's `astro-code` element. Website CSS that targets `.astro-code` or the previous `pre` structure needs adjusting; Sproutsite's own classes are unchanged.

## [0.6.2] - 2026-12-07

### Changed

- Added npm keywords, including `withastro`, so the package appears in the Astro integrations library under Utilities, and a link to the issue tracker. The code is unchanged from 0.6.1.

## [0.6.1] - 2026-12-06

### Added

- Added a complete example website for the fictional company Acme IT to the bilingual Showcase, with a homepage and a services page built from the existing building blocks. The homepage and the Showcase overview link to it.
- Documented how to connect the read-only Sproutsite MCP server at `https://mcp.sproutsite.dev/mcp` in Claude Code, Codex and other agents, including for websites set up manually.
- Documented the `ss-link--icon-only` class for icon-only links in custom header and footer markup.

### Changed

- Shortened the README to an entry point with a quick start, the website structure, website commands and links to the documentation for common tasks. Development commands, demo settings, release checks and implementation notes for Sproutsite contributors moved to `CONTRIBUTING.md` in the repository.
- Revised the English and German analytics consent guide: an options table, the exact rule for when visitors are asked again, a Matomo adapter that matches the working demo adapter, and tips for converting an existing Matomo tracking snippet.
- Contributor guides now point to `CONTRIBUTING.md`, which lists every repository command.

### Fixed

- Keep the hover text of filled buttons and card actions readable with custom `colors` in `site.yaml`. Where the cyan hover text would fall below 4.5:1 on the darkened button, Sproutsite uses the button's `content` color, or keeps the regular button colors when that is not readable either. The default palette is unchanged.

## [0.6.0] - 2026-12-05

### Added

- Add an optional analytics consent banner for development and production builds. Register local TypeScript adapters, such as Matomo, or configure the built-in Google Analytics 4 adapter. Visitors can change their choice through Privacy settings in the footer.
- Add `i18n.directoryUrls` to configure localized URL segments for groups of pages without a parent page. The language switcher and sitemap use the resulting routes.

### Changed

- **Breaking:** During a build, Sproutsite bundles TypeScript files directly inside `src/site-scripts/` as browser scripts on every page. Review existing files in that directory before upgrading. Move server scripts and other files that should not run on every page into a subdirectory or out of `src/site-scripts/`. Register analytics adapters under `src/site-scripts/consent/` to load them after consent.
- **Breaking:** Heroes with `type: fullscreen` now fill the viewport and account for the header height. Set `type: small` on existing heroes that should keep the previous compact presentation.
- Buttons no longer underline on hover. Filled button variants, including card actions, darken their background and switch their text to the hero cyan instead, like the footer social links.

### Fixed

- Keep the keyboard skip link visible at the viewport edge when it receives focus, and improve hover and focus styles for the language switcher.

## [0.5.44] - 2026-12-02

### Added

- Register website-owned Astro components for use in MDX sections. Validate imports and literal props, and document a reusable price list in English and German.
- Run package and starter tests in GitHub Actions for relevant pull request changes. Document both checks and show the CI status in the README.

## [0.5.43] - 2026-12-02

### Added

- Run repository checks on pull requests with GitHub Actions and document the workflow in English and German.
- Verify contact form validation, mail acceptance, and delivery failure with an isolated TLS SMTP test in CI.

## [0.5.42] - 2026-12-02

### Changed

- Document the live contact form flow, SMTP configuration, and delivery troubleshooting in English and German.

### Security

- Update Storybook's transitive `ws` dependency to 8.23.1.

## [0.5.41] - 2026-12-01

### Added

- Added a working contact form to the English and German contact pages. The form service sends submissions to the mail API with a separate server-side `FORM_KEY`. Updated the privacy notice and deployment instructions.
- Added three vertical padding options to the Alert component, with bilingual Showcase examples and a Storybook control.

### Changed

- Show compact, color-coded feedback for pending, successful, and failed form submissions. Align submit buttons with the form fields.
- Use `FORM_TEST_KEY` for the Showcase form service, with `CONTACT_TEST_KEY` supported as a fallback.

## [0.5.40] - 2026-11-30

### Added

- Added inline form responses with `response="inline"` and an HTML fallback when JavaScript is unavailable. The bilingual Showcase and Storybook demonstrate the four form variants.
- Added a bilingual blog post on building native forms for static websites.

### Changed

- Route Showcase and Storybook form submissions through a server-side proxy that adds the test key from the private environment.
- Index the whole website with Pagefind and document how to add search and position its button in an existing project's navigation.

## [0.5.39] - 2026-11-29

### Added

- Added a native `Form` component for contact, image upload, and test value storage and retrieval. Configure submission endpoints in `site.yaml`. The bilingual Showcase, Storybook, and MCP export include form examples.
- Added permanent redirects configured in `src/content/redirects.yaml`. Astro applies them during local development, and the build generates Nginx and Apache rules.

### Changed

- Reorganized the bilingual documentation around two paths for website owners and framework contributors. Expanded the guides for upgrading an existing website, adding Pagefind search, and deploying redirects.
- Added bilingual blog posts on static site search, MCP-assisted editing, and keeping old URLs working when pages move.

## [0.5.38] - 2026-11-28

### Added

- Added optional Pagefind search to the shared starter for all four language variants. Enable it with `search.enabled: true` to show the search dialog and generate a language-specific index in `dist/pagefind/` during the build.
- Extended starter verification to check the search controls, localized indexes, and disabled builds.

### Fixed

- Serve the built Pagefind index in development when the site uses a subpath such as `/demo/`.

## [0.5.37] - 2026-11-28

### Added

- Added bilingual Pagefind search for the Sproutsite documentation and Showcase. The navigation opens a keyboard-accessible dialog with ranked results, highlighted excerpts, relevance scores, and direct links to matching sections.
- Added build-time search index generation, local preview using the built index, and English and German setup guides for websites with a prepared Pagefind integration.

### Fixed

- Keep heading anchors below the sticky navigation and bring card images into view when opening links to card headings.

## [0.5.36] - 2026-11-26

### Added

- Added responsive background positioning for hero and footer images. Site settings support separate mobile positions, and individual heroes can override either setting.
- Added `npm run test:starter` to build all four local variants and verify language routes, switcher links, branding, and background images.
- Added a bilingual skills overview and a shared Codex and Claude Code skill for keeping starter documentation current.

### Changed

- Updated the English and German starter guides for both bilingual defaults and for configuring navigation, branding, and footer backgrounds.
- Preserved the starter's wave crops as CSS fallbacks and documented how to update the stylesheet in existing starter projects.

## [0.5.35] - 2026-11-25

### Added

- Added English as a default-language option for bilingual starter previews, with German routes under `/de/` alongside the German-first variant.
- Added configurable footer backgrounds with locale overrides and local public-image validation.

### Changed

- Refreshed the shared starter artwork with coordinated hero and footer waves and a neutral document mark for logos, favicons, and app icons.
- Updated the starter templates and generator handoff to share the same public assets across languages.

## [0.5.34] - 2026-11-23

### Added

- Added local previews and builds for the English, German, and bilingual starter templates using the Sproutsite checkout.
- Documented how to update, verify, and roll back the live MCP documentation snapshot.

### Changed

- Updated the English and German website guides and README for the bilingual option in the published `create-sproutsite` generator.

## [0.5.33] - 2026-11-22

### Added

- Added a validated, versioned MCP export of the English and German documentation and Showcase, with component imports, examples, and source links.
- Added a shared page-editing skill for Codex and Claude Code that consults the Sproutsite MCP server before creating, editing, moving, or removing pages.

## [0.5.32] - 2026-11-21

### Changed

- Established American English (en-US) as the default for English content in the agent guidelines, preserving explicit language preferences, proper names, technical identifiers, code and German content.
- Standardized American spelling across English website copy, documentation, metadata, Storybook labels and user-facing messages without substantive rewriting; preserved code blocks, original generation prompts and URLs.

## [0.5.31] - 2026-11-21

### Added

- Added safely serialized WebSite, WebPage and BlogPosting JSON-LD from existing content, optional public author metadata and visible bylines, with bilingual SEO documentation and installed-theme coverage.
- Added website-owned static robots.txt and English llms.txt endpoints with configuration-derived URLs and optional HTML discovery, without imposing demo content or crawl policy on consumer websites.

### Changed

- Updated current product copy, package metadata, examples and generated branding from Agent-ready to Agent-first Static CMS, retaining historical changelog entries and the distinction from integrated AI services.
- Refined English and German homepage copy and metadata; page titles now use an en dash and omit the site-name suffix when the name already appears.

### Fixed

- Emit a single sitemap.xml when no splitting is required, retaining necessary chunks for large sites.
- Explicitly hide decorative logo images and language flags from assistive technologies, preserve footer language-menu padding and use weight 600 for the selected language.
- Prevent duplicate target and rel attributes on Button links and reject duplicate HTML attributes during build validation, with regression tests.

## [0.5.30] - 2026-11-21

### Added

- Added small heroes with contextual eyebrows and introductions to all documentation pages in English and German, distinguishing supported workflows from planned capabilities.

## [0.5.29] - 2026-11-21

### Added

- Added typed local theme descriptors with multilevel inheritance, individually replaceable presentation/content components, ordered CSS and independent themes without implicit default styles or fonts.
- Added shared document ownership for metadata, main and localized error pages, explicit default-component exports, bilingual theme guides, installed-archive coverage and a generator-agent handoff.

## [0.5.28] - 2026-11-21

### Added

- Added independent Header/Footer replacements through validated local Astro paths, typed site/route props and public default components for delegation, using standard package imports and Vite aliases.
- Added a bilingual header/footer guide and overview card, local demo entry components and a generator-agent handoff; other component replacements and complete custom themes remain separate.

## [0.5.27] - 2026-11-21

### Added

- Added a validated project-owned CSS entry through `createSproutsiteConfig({ styles: [...] })`, loading the complete default theme before ordered site styles through Astro/Vite, with local imports, assets and development updates.

### Changed

- Documented small design changes in English and German, removed their open-status badges and prepared a separate generator-agent handoff; component replacement remains explicitly outside this CSS entry.

## [0.5.26] - 2026-11-21

### Added

- Added optional website-wide color configuration with inherited locale overrides, opaque-hex validation, default-theme CSS mappings and contrast checks for known color pairs.

### Changed

- Separated hero, footer and brand-navigation foregrounds from button text colors; connected default column dividers to the shared border color.
- Documented global palettes and manual wave/image recoloring in English and German, removed the resolved color-customization status badges and extended installed-package checks.

## [0.5.25] - 2026-11-21

### Changed

- Grouped language, external-link and blog settings into structured configuration, with recursive locale overrides, complete list replacement and compatibility for existing language, link and blog keys.
- Reordered the site settings by setup priority and updated English and German guides, keeping the demo configuration and all existing routes unchanged.
- Moved the demo hero waves into public assets and replaced the fixed CSS image with global `hero.background-image`, per-page overrides and explicit opt-out, shared by heroes, title fallbacks, blog and error pages.
- Grouped global hero classes under `hero.classes` in site configuration, preserving per-page overrides and reporting the former `hero-classes` setting with a migration hint.

### Fixed

- Kept localized URLs, Markdown links, sitemap alternates and error documents aligned with the explicit default locale, independently of locale-list order; verified English and German defaults in installed-package builds.

## [0.5.24] - 2026-11-20

### Added

- Added a copyable Apache-2.0 neutral starter asset set, a public manifest export with file hashes and ready-to-merge branding, reproducible generation and installed-package checks for copied branding and hero images.
- Added validated public-file branding configuration for header/footer logos, light/dark variants, favicons, app icons and site-wide sharing images, with localized field inheritance and neutral theme defaults.

### Changed

- Reused the canonical starter icons as default-theme fallbacks and documented the handoff to the separate create-sproutsite generator.
- Configured the Sproutsite demo through the same public branding workflow as consumer websites and documented setup in English and German, removing resolved branding and sharing-image status badges.

## [0.5.23] - 2026-11-20

### Fixed

- Kept cards in the same Columns row aligned by ignoring Astro-injected scripts when trimming column content margins.

## [0.5.22] - 2026-11-20

### Added

- Added 18 illustrated contributor topics in English and German, with detailed child guides, contextual status badges and alerts for partial or future capabilities.
- Added single or multiple Card badge descriptors sharing Badge variants and styles, with bottom-right image placement, a theme-colored fallback surface, optional hover/focus hints dismissible with Escape, strict literal MDX validation, bilingual showcase examples and Storybook variants.
- Added 22 illustrated next-step topics to the English and German website quick start, with detailed child guides for supported workflows and explicit alerts for partial or future capabilities.

### Changed

- Added introductory heroes to the bilingual getting-started, website-owner and contributor guides.
- Reworked the contributor entry into four short steps from a local checkout to a first checked edit, preserving all previous detailed sections on linked child pages.
- Added topic-specific hover/focus explanations to the status badges in the bilingual website quick start and kept hints open when keyboard focus scrolls between distant cards.
- Replaced the 22 website-guide card illustrations with close foreground compositions, a pale gray-blue upper wall and a defined navy-to-teal wave fading into the floor, following the maintainer's buttons reference.
- Reduced the website quick start to prerequisites, generating and starting a website, a first edit and one optional agent task; moved all previous detailed instructions to linked child pages without removing existing page routes.

## [0.5.21] - 2026-11-19

### Changed

- Set the homepage hero tagline in the body font while retaining its italic styling.

## [0.5.20] - 2026-11-19

### Added

- Bundled local variable EB Garamond normal/italic fonts with their original OFL notice and independent, validated `typography.headings` and `typography.eyebrow` settings, each with `family` (`serif` for EB Garamond, `sans-serif` for Nunito) and `weight`; defaulted both to serif/500 in both locales, including live header/footer wordmarks, while preserving existing body/UI and inline-emphasis typography.

### Changed

- Applied the selected eyebrow font family to the date labels above blog-card titles.
- Standardized heading line heights by semantic level through shared theme tokens across heroes, sections, cards and component titles, with tighter multiline card headings.
- Aligned the footer's symbol-to-wordmark spacing with the navbar on desktop and mobile.
- Replaced the bilingual demo contact copy with small contact heroes, shared environment-backed postal/email/LinkedIn cards and practical guidance for getting in touch, using the existing LegalIdentity component.

### Fixed

- Corrected blog overview article-card titles to h3 below the overview's h2, using the same heading typography as showcase cards in both languages.
- Kept the enclosing header navigation item highlighted on descendant pages in both languages and mobile menus, with distinct current-page and current-location semantics and segment-safe matching.

## [0.5.19] - 2026-11-18

### Added

- Documented the operator-reported SSL Labs and SecurityHeaders A+ results for sproutsite.dev with a dated deployment record, bilingual HTTPS/security-header guidance and footer links to the relevant sections.

### Fixed

- Kept directly linked section headings clear of the docked header, including the new security-check footer destinations.

## [0.5.18] - 2026-11-18

### Changed

- Matched all eight documentation and six blog illustration backgrounds to the approved showcase wave, replacing hard-edged ribbons with broad navy-to-teal gradients that fade into the studio floor while retaining foreground subjects.

## [0.5.17] - 2026-11-18

### Changed

- Refreshed all six bilingual blog illustrations in the approved navy-and-teal 3D style, updated alternative text and generation records, and expanded the responsive blog overview to three desktop columns.

## [0.5.16] - 2026-11-18

### Changed

- Reorganized the bilingual documentation overview around starting a website, checking/publishing and technical work, with task-oriented copy and hero jump links while preserving all eight destinations and existing illustrations.
- Reorganized the bilingual showcase overview around page structure, content, interaction and design, added hero jump links, and preserved all 15 topic destinations and existing illustrations.
- Replaced all eight documentation overview illustrations with the approved navy-and-teal 3D style, updated bilingual alternative text, and recorded prompts and provenance under docs/assets.
- Documented the approved illustration style, palette, responsive framing and generation-record workflow in docs/assets, with a permanent agent-guidance reference.
- Replaced all 15 showcase overview illustrations with a coordinated navy-and-teal 3D series, refreshed shared landscape/portrait example assets, and updated bilingual alternative text and generation records.
- Suppressed external-link arrows for icon-only links, including footer social buttons, while preserving their external-link security attributes.
- Added matching navy-and-teal 3D illustrations to the bilingual getting-started overview cards.
- Added a subtle shared border to cards for a clear outline with and without images.
- Split the bilingual getting-started documentation into website-owner and contributor guides, with generator setup, coding-agent startup, practical editorial prompts and a separate manual Astro integration reference.

### Fixed

- Removed hover text underlines from header navigation links while preserving active-page indicators and hover backgrounds on desktop and mobile.

## [0.5.15] - 2026-11-18

### Added

- Rebuilt the bilingual privacy policy with environment-backed controller/contact and hosting details, cookie/tracking information, scoped nginx and shared Traefik log retention, email retention and data-subject rights. Documented the confirmed seven-day policy during normal operation, reduced access logging, hourly rotation, five-minute cleanup, Copytruncate limitations and unresolved retention of external copies/backups.
- Added the documented PrivacyInfrastructure component and LegalIdentity email/controller views with validation, tests and Storybook examples.

### Changed

- Increased medium-weight links from 500 to 600 without changing unweighted links, and enforce noopener/noreferrer for all new-tab anchors through rendering and build verification.
- Unified default-theme link styling using native anchors, configurable automatic external-link attributes and optional CSS-only Lucide arrows for external, email and telephone links; enabled both options for the bilingual demo.
- Set inline bold emphasis in body text to font-weight 600, including Markdown and contact-box text, while preserving heading, logo and component-label weights.
- Replaced the bilingual legal-notice drafts with the supplied operator details, styled address/contact cards, editorial responsibility and project/license links using existing components.
- Moved legal operator details into an ignored .env, added an .env.dist template and the documented LegalIdentity component, and require complete non-example values when building pages that use it. Development previews fall back to clearly marked examples.

## [0.5.14] - 2026-11-18

### Added

- Added configurable footer link groups, local Simple Icons social links, copyright, a release-linked library version and a shared language switcher, with responsive desktop/mobile layouts and the supplied wave background.
- Prepared English/German legal notice and privacy pages with small heroes and clearly marked draft content.

## [0.5.13] - 2026-11-18

### Changed

- Added npm version, license, Node.js compatibility and documentation badges to the README, and moved the GitHub release link to the project links.

## [0.5.12] - 2026-11-18

### Fixed

- Track optional blog readiness in Astro's content store so requests during first-article parsing do not emit empty-collection warnings. Exercise this race with deliberately delayed parsing in the package installation test.

## [0.5.11] - 2026-11-18

### Security

- Updated Astro to 7.4.12 and raised its peer/development minimum to exclude versions affected by GHSA-mh32-jxcr-mh9f and GHSA-r3h5-4585-7x3w; updated the compatible MDX, Markdown and checking packages.
- Documented the remaining transitive picomatch ReDoS advisory GHSA-fc5q-39xc-vjpf, for which no patched npm release is currently available; no audit suppression, incompatible downgrades or unreviewed forks were introduced.

## [0.5.10] - 2026-11-18

### Fixed

- Treated missing, empty and asset-only blog directories as optional without missing-directory or empty-collection warnings, while preserving existing blog routes and Astro loading/validation for articles.
- Extended the package installation check to cover quiet blog-free builds and adding, editing and removing the first article in the running dev server.

## [0.5.9] - 2026-11-17

### Added

- Documented the separate create-sproutsite initializer for minimal English/German websites, with its own package lifecycle, and updated library publication guidance to reflect npm availability.

### Changed

- Made the published create-sproutsite generator the recommended English/German onboarding path, retained manual Astro integration, and corrected outdated publication notices and German starter file guidance.

## [0.5.8] - 2026-11-17

### Fixed

- Prevented inherited npm dry-run configuration from suppressing the local archive and dependency installation during publication checks.

## [0.5.7] - 2026-11-16

### Added

- Added a bilingual homepage FAQ section linking to the full FAQ.
- Added a prepublishOnly quality gate and a repeatable tarball installation test in an independent bilingual Astro consumer, covering root/subpath builds, components, assets, notices, errors, and sitemap output.

### Changed

- Clarified the homepage workflow from the perspective of editorial website users in English and German.
- Enabled public npm packaging and configured the official npm registry without publishing the package.
- Reorganized the npm README around consumer installation, complete website setup, content editing, and deployment; separated repository development and publication checks and corrected outdated package and localization guidance.
- Recorded the maintainer's AI-origin confirmation and Apache-2.0 authorization for project branding, derived icons/social card, and hero waves, while retaining third-party licenses and separate trademark treatment.
- Prioritized editorial website users in the agent guidelines and bilingual getting-started documentation, separating package use, content editing, publishing, and framework contribution.

## [0.5.6] - 2026-11-16

### Added

- Added Accordion and AccordionItem with DaisyUI/native details, optional Lucide icons, Feature-style colors, configurable surfaces, whole-box toggling, bilingual showcase examples, and Storybook controls.
- Added a generated accordion illustration to the English and German showcase overview cards.

### Changed

- Reworked the English and German FAQ pages into two themed accordion groups with initially open first answers, refreshed Sproutsite-specific copy, and links to relevant guides.
- Replaced the homepage's agent-friendly feature icon with Lucide Bot in both languages.

## [0.5.5] - 2026-11-15

### Added

- Added sitemap.xml with canonical page URLs, content-derived lastmod dates, translated hreflang links and x-default, using the official Astro sitemap serializer and preserving its index output.
- Added English and German deployment documentation for Apache and Nginx, including static builds, localized error documents, subpaths, and deployment checks.
- Added a deployment overview card in both languages with a generated illustration matching the documentation artwork.

### Changed

- Halved the eyebrow's leading line length from 2.5rem to 1.25rem.

## [0.5.4] - 2026-11-15

### Added

- Displayed the version from VERSION beneath the footer logo without shifting surrounding content, and included VERSION in package distributions.

## [0.5.3] - 2026-11-15

### Added

- Added shared small-hero error pages with /404 and /500 development previews and static 404.html/500.html for server error documents, with localized playful copy and noindex metadata.
- Split error-page introductions from their explanatory content and homepage action using the shared Hero and Section components.
- Added localized error-page previews and flat language-suffixed HTML files for each additional configured language.

## [0.5.2] - 2026-11-15

### Fixed

- Prevented consecutive paragraphs inside Columns from adding their vertical margins together.

### Changed

- Reduced the big hero's mobile top clearance after the navbar from 4.5rem to 1.5rem while retaining desktop spacing.

- Restored default spacing for the homepage feature section in both languages.

- Removed repetitive homepage copy and added a concise bilingual closing section with distinct Showcase and getting-started actions; replaced the broad security claim with specific static-hosting copy.

- Replaced the homepage benefits list with four bilingual Feature cards directly after the workflow, retaining the existing Info and FAQ links below them.

- Expanded Feature icon sizes to xs/sm/md/lg/xl, retaining md as default and migrating former large examples to xl to preserve their appearance.

- Moved the bilingual homepage principle section directly after the feature strip and paired its text with a three-step workflow using existing Columns, Feature, and Lucide separators.

- Migrated existing alternating Showcase, Documentation, FAQ, Info, and blog sections to odd/even tone mappings in both languages while preserving their rendered colors and explicit tone examples.

- Numbered both homepage translations consecutively from 01-features through 04-further-reading and documented section numbering from 01.

- Removed the extra homepage feature title, allowed Feature H2 headings to introduce a section, and alternated homepage section surfaces in both languages.

- Increased the default Columns divider gap to 6rem, with a 2/4/6/8/12rem preset scale and half-sized mobile gaps, including automatic mobile inheritance.

- Replaced numeric Columns divider gaps with xs, sm, md, lg, and xl CSS presets; md remains the default and mobile spacing inherits the general preset when omitted.

- Switched Columns dividerGap and dividerGapMobile to rem, including defaults and examples, so spacing scales with the root font size.

- Kept large Columns divider gaps between actual content areas to avoid overflow at narrow desktop widths.

- Split English and German showcase examples into focused sections with alternating default and muted surfaces and contextual eyebrows, while preserving the section tone demonstrations.

### Added

- Added Feature card layout with left-aligned content, a shared tinted or explicit background, and no separate icon box, with bilingual showcase and Storybook examples.

- Added shared Columns gap and gapMobile presets for layouts with or without separators, retaining existing layout defaults and legacy divider spacing options.

- Added explicit Feature icon background colors and applied muted green and teal hex palettes to the homepage workflow.

- Added a large Feature icon size that doubles the symbol and background box, with bilingual column examples and a Storybook story.

- Added centered and top alignment for Columns icon separators, including vertical Feature icon alignment and bilingual showcase examples.

- Added interchangeable Lucide icon separators to Columns, with responsive direction, row-boundary handling, existing spacing/color controls, bilingual showcase examples, and Storybook stories.

- Added a vertical Feature layout with centered content, preserving the horizontal default, plus bilingual showcase examples and Storybook controls.

- Added odd/even section tone mappings resolved from the numeric filename prefix, preserving fixed tones, with bilingual homepage configuration and showcase examples.

- Added section frontmatter spacing presets (small, default, large), with half or double desktop padding, unchanged mobile spacing, and bilingual showcase examples.

- Added a bilingual homepage feature section directly after the hero, using the existing Columns, Feature, and responsive divider components.

- Added optional responsive Columns dividers with a light gray default, custom hex colors and configurable desktop and mobile spacing, bilingual layout examples, and Storybook controls.

- Added the Feature molecule for icon-and-text benefits, with soft, solid, and plain treatments, semantic and validated custom hex colors, configurable heading levels, validated MDX, bilingual showcase examples, Storybook stories, and a generated overview illustration.

## [0.5.1] - 2026-11-15

### Added

- Added an English and German article about adopting Apache 2.0, with a generated licensing illustration and links to the official license and FAQ.
- Completed the bilingual blog overview with English and German site settings, localized article links and fallback copy, and checks covering article pairs and publication dates.
- Added complete English showcase and documentation content alongside the German localized files, including translated metadata, image descriptions, and code examples.
- Integrated local Lucide SVG icons through the default theme's accessible Icon atom, validated MDX usage, a bilingual showcase page, and Storybook examples.
- Retained Lucide's ISC and Feather-derived MIT notices with the distributed third-party licenses.
- Added optional rounded square icon backgrounds with semantic theme colors, automatic contrast colors, and bilingual showcase and Storybook examples.
- Added configurable header CTAs with button variants, optional Lucide icons, and CSS separators.
- Added a configurable language switcher with local MIT-licensed flags, translated page and blog targets, homepage fallback, and support for a single configured language.
- Added a fullscreen native-dialog mobile menu with inline language selection, full-width CTAs, keyboard controls, scroll locking, and a wrapping navigation fallback without JavaScript.
- Added validated `small`, `big`, and `fullscreen` hero types and matching CSS modifiers. The default is `small`; fullscreen sizing remains reserved for later styling.

### Changed

- Set both homepage heroes to `big` with additional top spacing; other heroes and title fallbacks use `small`.
- Moved Info and FAQ to the footer, separated footer links with middle dots, and replaced demo contact addresses with `grow@sproutsite.dev` in both languages.
- Aligned header control heights and hover backgrounds, removed navigation link borders and inset shadows, and refined language dropdown positioning, arrow, spacing, and shadow.
- Added tone-aware leading lines to eyebrows and matched their hero font size to section eyebrows.

### Fixed

- Updated accessibility checks to discover every generated page and exercise English and German component examples, corrected localized anchor links and theme reference values, and localized shared navigation and foundation specimens.
- Corrected button row alignment in tabs, columns, and prose, centered button icons, and standardized icon-to-label spacing with bilingual showcase examples.

## [0.5.0] - 2026-11-14

### Added

- Added the official Apache License 2.0 text and a NOTICE recording Björn Hempel's authorship and the project's origin.
- Documented third-party licenses, retained font notices, and unresolved provenance checks for existing visual assets; included MIT license texts for the theme's CSS dependencies.

### Changed

- Declared Apache-2.0 licensing and author metadata in the package, included license and notice files in npm archives, and documented licensing and trademark scope in the README and agent guidelines.

## [0.4.4] - 2026-11-14

### Added

- Added English default content and German localized content, site settings, and routes under `/de/`, with Astro i18n configuration and theme message files.
- Added optional hero claims, primary and secondary actions, taglines, and title highlighting with validated frontmatter and the existing Button component.

### Changed

- Refined the homepage hero hierarchy and highlighted the wordmark to strengthen the Sproutsite brand presentation.
- Regenerated logo, favicon, app icon, and social preview assets with darker layer gradients, a horizontal stem gradient, and subtle leaf veins. Small favicons and monochrome variants retain simplified artwork.

### Fixed

- Aligned the logo layers to shared outer edges and equal spacing, centered the sprout, and refined the upper notch and lower layer thickness.

## [0.4.3] - 2026-11-12

### Changed

- Refined the public homepage around the Sproutsite working model, including balanced content columns, clearer next steps, and alternating section surfaces.
- Improved the default theme's primary typography, tone-aware eyebrows, and dark hero-inspired footer treatment with accessible link and focus colors.
- Documented the user-facing content writing style and added the Sproutsite brand update to the project journal.

## [0.4.2] - 2026-11-11

### Changed

- Replaced the homepage's technical hero illustration and the shared hero grid with responsive organic SVG waves in navy, blue, teal, and green, supported by dedicated hero color tokens and updated theme documentation.
- Extended the waves toward the center on desktop, aligned the illustration to the top, and refined the color gradients and text/navigation overlays. Tablet and mobile views retain reduced intensity; content, typography, and hero height remain unchanged.

## [0.4.1] - 2026-11-10

### Added

- Added the reference-based Sproutsite sprout-and-layers identity: standalone light, dark, monochrome, and icon SVGs, locally outlined Nunito lettering, and separate brand color tokens.
- Added a reproducible TypeScript asset generator, SVG/ICO/PNG favicons, Apple and web app icons, a static base-aware manifest, and a product Open Graph card.

### Changed

- Integrated the shared logo in the responsive header and footer, with white and navy wordmark states, while retaining the existing page design and consumer site names.

## [0.4.0] - 2026-11-10

### Changed

- Established Sproutsite — The Agent-Ready Static CMS as the product identity across the website, package, documentation, examples, tests, and Storybook.
- Renamed package imports and public helpers to Sproutsite, moved the core to `src/lib/sproutsite/`, and aligned theme classes (`ss-`) and the base-path environment variable (`SPROUTSITE_BASE`). Consumer imports and custom theme overrides must be updated together.
- Set the canonical product URL to `https://sproutsite.dev` and repository links to `sproutsite/sproutsite`; added consistent Open Graph and summary-card metadata.
- Replaced the previous product icon with a typographic wordmark and removed the favicon pending a new visual identity. Existing page URLs, component behavior, and visual theme remain intact.

### Fixed

- Applied the configured deployment base to Button navigation links, as uncovered by the full internal-link check under `/demo/`.

## [0.3.0] - 2026-11-01

### Added

- Added validated MDX layout components for columns, alerts, cards, images, and contextual eyebrows.
- Added a self-documenting website with a component showcase, documentation pages, optimized local images, and reusable hero theme classes.
- Added responsive transparent and glass header states, a compact fallback page title, and a sticky footer layout.

### Changed

- Reorganized default-theme components by Atomic Design and consolidated their nested CSS structure.
- Refined semantic typography, spacing, prose handling, navigation states, cards, and section layout options.
- Simplified section filenames, reserved underscored support directories, and improved heading anchors and content validation.

## [0.2.3] - 2026-10-30

### Added

- Added a dedicated light Sproutsite DaisyUI theme with semantic colors, typography, spacing, radius, and elevation tokens.

### Changed

- Applied the new design tokens to the shared page layout, navigation, hero, sections, footer, and fallback heading.

## [0.2.2] - 2026-10-30

### Added

- Added a dynamic GitHub release badge to the README.

## [0.2.1] - 2026-10-30

### Changed

- Reorganized the default-theme styles into documented foundation, component, and theme modules behind a single stylesheet entry point.

## [0.2.0] - 2026-10-30

### Changed

- Made `NN-section.name.md` the required naming convention for content sections.
- Updated the content validator, section sorting, documentation, and all bundled example content for the new convention.

## [0.1.1] - 2026-10-27

### Fixed

- Included the installed default theme's Astro components and layouts in Tailwind's source scan so packaged websites receive all required utility classes.

## [0.1.0] - 2026-10-27

### Added

- Introduced the initial Sproutsite file-based content framework, default DaisyUI theme, validated content contract, static routing, SEO metadata, sitemap, tests, and accessibility checks.
- Added the installable package surface for content collections, Astro configuration, and the shared page route, together with local tarball verification.
