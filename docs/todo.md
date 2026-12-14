# Open tasks

Deferred follow-ups and open improvement suggestions. Add an item when work is postponed or proposed, note what blocks it, and remove it once it is done or declined. The maintenance rules are in `AGENTS.md`.

## Public beta roadmap

Goal for the next weeks: make Sproutsite known as a public beta, win the first independent users and collect feedback for 1.0. Work from top to bottom; each block takes about one to two weeks at roughly ten hours per week. Organic reach comes first, paid advertising last. Keep claims factual: Sproutsite is an agent-first static CMS that contains no AI agent.

Orientation for the first 90 days after the public launch, not success criteria: 100 GitHub stars, 5,000 website visitors, 10 independent users, 5 external Sproutsite websites. Real users and published websites count more than reach.

Reserve about a third of the weekly time for answering feedback once outreach starts (Block 4), so new users are not left waiting.

### Block 1 – Launch readiness (about 2 weeks)

- **Fresh-user test of the quick start.** On a clean machine or user account, follow only the README and sproutsite.dev: `npm create sproutsite@latest` in English, German and bilingual, first preview, first edit, build, deploy. Note every point where you had to guess and fix the docs. (~3 h)
- **Agent workflow test with Codex and Claude Code.** In a fresh project, let each agent change the homepage, add a page with cards, and move a page, using only `AGENTS.md`, the `sproutsite-edit-page` skill and the MCP server. Record prompts that worked; they feed the example prompts in Block 3. (~3 h)
- **Communicate the public beta status.** Rewrite the About page (`/info/`) for prospects: idea and principles, license, maturity, who maintains Sproutsite; move “How a page is assembled” into the documentation. Add the FAQ question “How mature is Sproutsite and who is behind it?” with known limitations (for example two languages, one maintainer, pre-1.0 minor releases may need changes). Mention “public beta” once in the homepage hero area or eyebrow, not on every page. Then decide whether the header links to FAQ or About. _Needs the maintainer's decision_ on how openly to describe maturity and whether reference websites may be named. (~4 h)
- **Feedback channels before outreach.** Organization-wide issue forms (bug, documentation), `SECURITY.md` and `SUPPORT.md` live in the `sproutsite/.github` repository; questions and ideas go to the Q&A and Ideas discussion categories, and private vulnerability reporting is enabled in all four repositories. Still open: add a pinned Discussion “Built with Sproutsite” where people can share websites, link Q&A and issues from the README, the Contact page and the FAQ, and label a few small issues `good first issue`. (~1.5 h)
- **Real websites in the Showcase.** Next to the fictional Acme IT example, show real websites built with Sproutsite: sproutsite.dev itself and, with the owner's permission, benkert.life. One card each with a screenshot, a sentence on what the site uses, and a link. _Needs:_ permission from each site owner. (~2 h)
- **Search engines.** Verify sproutsite.dev in Google Search Console and Bing Webmaster Tools, submit `sitemap.xml`, check the coverage report and fix indexing errors. This is also step 1 of “SEO: Google site name and sitelinks” below. (~1 h)
- **Record baselines.** Before outreach, note in a dated private file or spreadsheet: GitHub stars, forks and traffic for the three repositories (all currently at 0 stars), weekly npm downloads of `sproutsite` and `create-sproutsite`, Matomo visitors and referrers per week, Search Console impressions. Consent-based Matomo counts only visitors who allow statistics, so treat its numbers as a lower bound. (~1 h)

### Block 2 – Directories and registries (about 1 week)

- **Astro integrations library.** `sproutsite` carries the `withastro` keyword since 0.6.2. Not listed on 2026-12-11 (https://astro.build/integrations/?search=sproutsite returns no results). Check again around 2026-12-25; if it is still missing, file an issue at https://github.com/withastro/astro.build/issues/new/choose with the npm link, a square SVG logo and the Utilities category. If it is listed, check the description and category. (~1 h)
- **Astro Showcase.** Submit sproutsite.dev (and other real Sproutsite websites with permission) to https://astro.build/showcase/; check its current submission rules first. (~0.5 h)
- **Astro themes directory for the starter.** `create-sproutsite` deliberately has no `withastro` keyword: the integrations library lists packages installed into an Astro project, and a second, uncategorized entry would confuse. Starters belong in https://astro.build/themes/, which has its own submission process. Research its requirements (for example public demo, repository, screenshots, license), then decide whether to submit. (~1.5 h)
- **Official MCP Registry.** Register the hosted server `https://mcp.sproutsite.dev/mcp` as a remote server: add a `server.json` to `sproutsite-mcp`, verify the namespace (GitHub organization or the `sproutsite.dev` domain) and publish with the registry's publisher tool. Check the current requirements first. Several MCP directories import from this registry, so do it before submitting elsewhere. (~2 h)
- **Other MCP directories.** Review and claim the existing Glama entry (description, logo, link to the docs). Then check which of GitHub's MCP registry, PulseMCP, Smithery and MCP.so already list the server through the official registry and submit only where needed. Use one consistent description: read-only documentation and Showcase for coding agents that build Sproutsite websites. (~2 h)
- **Awesome lists.** Check the contribution rules of awesome-astro and an established awesome MCP servers list; submit one entry each where Sproutsite fits. Skip lists that only accept projects with a minimum of stars or age until that is met. (~1 h)

### Block 3 – Demonstration and content (about 2 weeks)

- **Short screen recording first, video second.** Record a 60–90 second video: `npm create sproutsite`, one prompt to Claude Code or Codex, the changed page in the browser, the build. A muted GIF of the core moment goes into the README and the homepage; the full video goes to the blog and social posts. Use the prompts from the Block 1 agent test. (~4 h)
- **Example prompts.** The coding agents guide already contains first tasks and ideas; extend it into a short, tested prompt collection (create a page, change the hero, add cards, move a page with redirects, translate a page) for Codex and Claude Code. (~2 h)
- **Launch article “Introducing Sproutsite”.** On the Sproutsite blog (en/de): the problem, how it works, public beta status, what is missing, how to try it and give feedback. This is the link for every launch post in Block 4. (~3 h)
- **Technical articles, one every one or two weeks.** Publish on the Sproutsite blog first, then cross-post to DEV Community with `canonical_url` pointing to sproutsite.dev. Suggested order: “Building and maintaining a website with Claude Code or Codex and Astro” (one tutorial for both agents instead of two), “Why your Git repository can be your CMS”, “Do we still need a CMS in the age of AI agents?”. Write “How MCP helps coding agents edit websites” only with concrete before/after examples; do not claim reliability gains without evidence. (~3 h each)
- **Readable RSS feed view.** Since 0.6.4 the blog publishes `/blog/rss.xml` per language, but opening the “Subscribe via RSS” link shows raw XML in most browsers. Add a small XSL stylesheet through the `stylesheet` option of `@astrojs/rss`: feed title, one sentence on what a feed is and how to subscribe, and the article list, in English and German, styled to match the website without the theme CSS build. Theme/package change, ships with a patch release (planned for 0.6.5). (~1–1.5 h)

### Block 4 – Community outreach (about 2–3 weeks, then ongoing)

Start small, learn from the first reactions, then go broader. Follow each community's self-promotion rules and answer every comment.

- **Soft launch.** Personal LinkedIn post and the showcase channel of the Astro Discord, linking the launch article. Ask three to five developers you know to try the quick start and report where they got stuck; fix the findings before the next step. (~2 h + fixes)
- **Agent communities.** Share a concrete workflow (video or tutorial, not just the project link) in Claude Code and Codex communities, for example the relevant subreddits and official forums or Discord servers. (~2 h)
- **Reddit.** Check the rules of r/astrojs, r/webdev (Showoff Saturday) and r/ClaudeAI; post at most one tailored post per community. (~1.5 h)
- **Show HN.** Only after the fresh-user test, the feedback channels, the video and the soft-launch fixes are done. Prepare a plain title (“Show HN: Sproutsite – a Markdown CMS for Astro that coding agents can maintain”), a short first comment on motivation and limits, and block the following day for answers. (~2 h + one day of availability)
- **Accompany first users.** Reply to issues and discussions within two working days during the launch weeks; ask users for a short note on what they built and what blocked them. (ongoing)
- **Build in public.** A short monthly blog post on what changed and what users reported, cross-posted to LinkedIn. Use the existing blog instead of a separate channel. (~1.5 h per month)

### Block 5 – Monitoring and evaluation (from Block 4 on, about 1 hour per week)

- **Campaign links.** Matomo reads `mtm_campaign` and `utm_*` parameters without code changes. Define one naming scheme (for example `mtm_campaign=launch&mtm_source=hn`) and use tagged links in every post. (~0.5 h)
- **Conversion events.** Link tracking is already enabled in the Matomo adapter, so outbound clicks to GitHub, npm and the documentation are recorded. Decide which further events matter (for example copying the `npm create` command) and implement them only if the existing data is not enough. (~1–2 h)
- **Weekly review.** Compare the Block 1 baselines with visitors and referrers, GitHub stars, forks and traffic, npm downloads and Search Console data. Read npm downloads critically: mirrors, CI and bots inflate them; `create-sproutsite` downloads are a better signal for new websites than `sproutsite` downloads. Count real websites from the “Built with Sproutsite” discussion and from user reports. (~1 h per week)
- **Feedback log.** Turn recurring feedback into items in this file, ranked by how many users it blocks; adjust the outreach plan after each block. (part of the weekly review)

### Block 6 – Stable release and broader launch (after the public beta)

- **Define 1.0.** Decide which APIs, content fields, components, theme slots and CSS classes become stable, and the quality bar (tests, accessibility checks, documentation coverage).
- **Trademark policy.** Apache-2.0 Section 6 only excludes trademark rights; it does not say what is allowed. Add a short `TRADEMARKS.md` (linked from the README and the About page) that covers permitted uses such as “Built with Sproutsite” and articles or talks, requires forks to use a different name, and allows the logo only unchanged. Examples: the Rust and Node.js trademark policies. _Needs the maintainer's decision_ on the permitted uses and possibly legal review, especially if the name is registered as a trademark. Do this before the 1.0 launch at the latest.
- **Beta feedback and migration path.** Work the feedback log into the 1.0 scope. Test the update path from the oldest supported 0.x version with the existing “Updates and backups” guide and document the steps for 1.0.
- **Release candidate.** Publish `1.0.0-rc` versions, ask beta users to test them on their websites, then release 1.0. Remind the `create-sproutsite` starters to raise their range.
- **1.0 launch.** Launch article, a second Show HN only if the changes are substantial, and Product Hunt. Consider paid promotion only after evaluating the organic reach.

## SEO: Google site name and sitelinks

Goal: a search for `sproutsite` shows one main result named “Sproutsite” (today Google shows “sproutsite.dev”) with relevant subpages as sitelinks, instead of separate results for `/`, `/de/` and subpages. Google decides alone whether it shows sitelinks and which site name it uses; the work below only improves the preconditions. A young brand with few external links and little search volume is probably the biggest factor and cannot be fixed in code; do not present guesses about Google's choices as causes.

The maintainer received an analysis brief from another agent (check site identity, hreflang, hierarchy, technical SEO, external signals, and place each change in Sproutsite core, website configuration, sproutsite.dev or external steps). A first review on 2026-12-14 against a fresh local build and the live site produced the findings below. The maintainer decided: record them here, then continue with the full analysis and a prioritized proposal. **Do not change code, content, configuration or the server before the maintainer approves the proposal.**

Already correct, no change recommended (checked 2026-12-14, local build and live identical, 198 sitemap URLs):

- `www.sproutsite.dev` redirects permanently (308) to `https://sproutsite.dev/` with path and query, with its own Let's Encrypt certificate (Traefik router, 2026-12-14). In Search Console, start “Validate fix” for “Not found (404)”; the two deliberate test URLs from the deployment guide (`/this-page-does-not-exist/`, `/de/diese-seite-gibt-es-nicht/`) stay 404 on purpose.
- Google Search Console (domain property, checked 2026-12-14): sitemap read successfully with 198 URLs; 178 pages indexed; `/` and `/de/` are indexed with Google accepting our canonicals; the two blog RSS feeds are “Crawled – currently not indexed” as expected. The “temporary processing error” for sitemaps in URL inspection dates from earlier crawls; the live sitemap is valid.
- Trailing-slash redirects are relative (`/faq` → `/faq/`) since `absolute_redirect off;` was added to the serving Nginx block behind Traefik on 2026-12-14; the deployment guide documents it.
- `WebSite` JSON-LD on the homepage only, with `@id` `https://sproutsite.dev/#website`, `name: Sproutsite`, `url`, `description`, `inLanguage: [en, de]`; subpages carry `WebPage` with `isPartOf` that `@id`. `og:site_name` is “Sproutsite”, titles carry the brand.
- hreflang lives in `sitemap.xml` (`en`, `de`, `x-default`, reciprocal and self-referencing). Google accepts sitemap hreflang as equivalent; adding HTML `<link rel="alternate">` tags would duplicate it.
- Canonicals, `robots.txt` (`Allow: /` plus sitemap), 404 for unknown URLs, visible breadcrumbs (`breadcrumbs.enabled: true` in `src/content/site.yaml`).

Open steps, in priority order:

1. **Recheck search consoles (maintainer, external, around 2026-12-28).** Bing Webmaster Tools is set up (verified by DNS CNAME, sitemap submitted 2026-12-14): check that the sitemap status is no longer “Processing” and about 198 URLs were discovered. In Google Search Console, recheck the Search Console in one to two weeks: the `www.` 404 validation, the canonical of `/showcase/heroes/big/` and `/showcase/heroes/fullscreen/` (indexing requested 2026-12-14; Google still chose the old `/showcase/hero/…` URLs from its 2026-12-05 crawl, which now redirect), and the 21 “Discovered – currently not indexed” pages.
2. **`BreadcrumbList` JSON-LD from the visible breadcrumbs.** Missing today. Generate it in the core from the same data as the visible breadcrumbs (only when `breadcrumbs.enabled`), so it is derived, not fabricated (see `AGENTS.md`: no fabricated JSON-LD). Check the current Google breadcrumb documentation first: as far as remembered, Google stopped showing breadcrumbs in mobile results in early 2025, so the benefit is moderate. Package change → patch release.
3. **Header links (sproutsite.dev content decision).** The header links Showcase, Documentation, Blog and Contact; FAQ, Features (`/features/`) and Info (`/info/`) are linked from the homepage body and footer only. Decide together with “Communicate the public beta status” (FAQ or About in the header) and “Features page in the navigation” below.
4. **Optional, low value:** `/index.html` answers `200` (duplicate of `/`, covered by the canonical; a redirect is optional).

Not recommended: hreflang tags in HTML (duplicate of the sitemap), `SoftwareApplication` JSON-LD (Google shows it only with ratings or offers, which would be fabricated), new pages or a restructured navigation just for sitelinks.

For the full analysis, read the current Google Search Central pages instead of relying on memory: [sitelinks](https://developers.google.com/search/docs/appearance/sitelinks), [site names](https://developers.google.com/search/docs/appearance/site-names) (homepage `WebSite` data, `alternateName`), [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions), [canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb). Recheck the live findings with `curl` (redirects for `/faq`, `http://`, `www.`, `/index.html`) and the local build (`npm run build`, then inspect `dist/index.html`, `dist/sitemap.xml`). Report which findings are confirmed locally, live, or only assumed.

## Website content

- **Overview image for the Lists Showcase.** The card “Lists” on `/showcase/` and `/de/showcase/` has no image yet. Generate `src/content/pages/showcase/_assets/lists.png` following `docs/assets/README.md` (for example a three-dimensional board with bulleted lines and a few icons in front of them), add it to the card in `01-introduce.mdx` and `01-introduce.de.mdx` with a suitable `imageAlt`, and record prompt and provenance. _Blocked by:_ the maintainer generates the image with Codex.
- **Showcase follow-ups.** All Showcase pages now address prospects first and keep a labeled “Details for implementation” part. When adding examples later: heading anchors no longer contain the section number, so renumbering keeps them; renaming a section file or heading still changes them (the build reports missing fragments); pages with their own hero need no separate intro section; component checks in `scripts/test-a11y.ts` use the shared `implementation` locator instead of counting across the whole page.
- **Showcase pages without prospect examples.** `sections`, `foundations` and `icons` (partly `navigation`) start with “How to change it” and technical demonstrations. Add one realistic example of the fictional IT company first (for example a page excerpt with alternating surfaces, contact details with icons, the website's brand colors). Adding sections at the start no longer changes anchors.
- **Showcase hero subpages.** `heroes/small`, `big` and `fullscreen` describe themselves (“A title and a short introduction are enough”, eyebrow “Showcase”, button “View the configuration”). Show a realistic hero of the IT company matching the prompts on `heroes/` and a real content section below it.
- **Showcase page endings.** Every page ends in the technical part. Append a short closing section with the next step (back to the overview, getting started, FAQ); appending keeps all existing numbers.
- **Showcase pointer for developers and contributors.** The overview does not mention registering website-owned components (`src/content-components.yaml`), Storybook or the contributing guide. Add a card or sentence at its end.
- **Images for realistic Showcase examples.** The pilot uses the existing abstract illustrations. Create fitting images (for example for the fictional IT company) following `docs/assets/README.md`, with prompts and provenance recorded.
- **MCP mapping follows the component reference.** `tools/mcp-export/snapshot.ts` maps each component to a Showcase page; update it when technical component docs move.
- **Documentation structure.** Reorganize into Getting started / Guides / Reference / Contributing; move `checks`, `package` and `storybook` to Contributing; remove the duplicate publishing topic; shorten URLs and register 301 redirects for every moved page (see `AGENTS.md`).
- **Showcase card for code blocks.** The new page `showcase/code-blocks/` is linked from the typography page but has no card in the overview yet, because every card there has an illustration. Generate a card illustration following `docs/assets/README.md` (for example a white browser panel with a dark code block, a small copy icon and a wrapped text line), record prompt and provenance in `docs/assets/showcase-images.md`, then add the card to the “Look and feel” group (`showcase/05-look`, four cards at `span={3}`).
- **Test the homepage prompts.** The eight prompts in `src/content/pages/02-start(.de).mdx` are untested; only the earlier Wurzelwerk wording worked with Codex. Run at least one with Codex and one with Claude Code, check that the agent uses `npm create sproutsite@latest` and placeholders instead of downloaded photos, and adjust the shared wording if needed. Also align the three Showcase prompts in `showcase/select-panels/03-prompts` with the homepage wording.
- **Features page in the navigation and maintenance.** `/features/` (`/de/funktionen/`) is linked from the homepage and the footer only. Decide together with the FAQ-or-About question in Block 1 whether the header links to it. Update the page when a release adds or removes a user-visible feature.
- **Homepage “Next steps” card lengths.** The “Set up a website” card is much longer than the other three because it also holds the contributor link. Consider moving “contribute” to a plain link below the card row.

## Framework feature ideas

Suggestions from a feature review of version 0.6.4 that go beyond content work. Each needs the maintainer's decision; check the Versioning rules in `AGENTS.md` before shipping one.

- **Theme architecture follow-ups.** Sproutsite 0.7.0 ships Default, Minimal and Immersive on an internal base (`src/themes/base/`). Next steps:
    - **Editorial and Tech themes.** Editorial (magazine- and text-oriented) and Tech (modern, technical, high contrast) as further official themes once Minimal and Immersive have shown which parts of the base hold.
    - **Export the base for own themes.** Keep `baseTheme` internal while it still changes often; export it later as a documented starting point for independent themes (a compatible addition).
- **More content components for the Showcase.** Proposed 2026-12-13 (breadcrumbs done), ranked by benefit for typical business, project and documentation websites; each is a new optional MDX component (patch release) with Storybook story, tests, Showcase page with implementation part and MCP mapping:
    1. **Steps** (DaisyUI `steps`): numbered process, for example “How we work together”.
    2. **Stats** (DaisyUI `stat`): a few key figures with labels; only real numbers.
    3. **Timeline** (DaisyUI `timeline`): company history, milestones, roadmap.
    4. **Quote / testimonial** (card with DaisyUI `avatar`): quote with name, role and optional photo.
    5. **Person / team card** (DaisyUI `avatar`): photo or initials, name, role, short text, contact link.
    6. **Pricing example**: a Showcase example built from Card, Badge and lists, without a new component.
    7. **Screenshot frames** (DaisyUI `mockup-browser`, `mockup-phone`): frame product screenshots.
    8. **Image gallery / carousel** (DaisyUI `carousel`): only with keyboard operation and visible controls; a grid with Columns covers most cases today.
       Deliberately left out: modal, drawer, dock, toast, dropdown, countdown, rating, progress, loading, skeleton, swap, indicator, chat bubble and diff; they need scripts, invite invented data or suit applications rather than content pages.
- **Combined component imports in MDX.** The MDX validation in `src/lib/sproutsite/validation.ts` matches one regular expression per component group, so `import { Card, CardActions, Column, Columns } from 'sproutsite/components';` fails with a generic error while two separate imports pass. Found while writing the theme demos. Accept any combination of documented components in one import (ideally from the import's AST specifiers), or name the allowed groupings in the error message.
- **`noindex` per page.** An optional `page.yaml` field that renders `<meta name="robots" content="noindex, follow">`, drops the canonical link and leaves the page out of the sitemap, for example for thank-you or campaign pages. Today only error pages are `noindex`.
- **Sharing image per page.** An optional `page.yaml` image that overrides `branding.sharingImage` for Open Graph and Twitter Cards; blog articles could fall back to their card image. Today only the website-wide image exists.
- **Canonical override per page.** An optional absolute canonical URL for content that is also published elsewhere.
- **Built-in `robots.txt`.** Generate `robots.txt` with the sitemap entry by default, with an opt-out and room for custom rules. Today the documentation provides an endpoint example.
- **Generated `llms.txt`.** Optionally build an `llms.txt` from page titles and descriptions and set the discovery link automatically. Today websites write their own file and middleware.
- **Security header configuration.** Sproutsite cannot set headers in static output, but it could generate a configuration for administrators, like the redirect rules: Apache and Nginx snippets in `artifacts/` with HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a Content Security Policy derived from what the website actually loads (Pagefind needs `'wasm-unsafe-eval'`, consent services need their hosts). Start with a documented baseline, then decide whether the CSP is generated.
- **SEO report after the build.** A short summary of missing or duplicate titles and descriptions, overlong descriptions and pages without a sharing image.
- **More structured data.** `Organization` or `LocalBusiness` JSON-LD from operator settings, and `BreadcrumbList` from the page tree. Only from real data; do not invent values.
- **Temporary redirects.** Allow `302`, `307` and `308` in `redirects.yaml` next to the current `301`.
- **More feed formats.** Atom or JSON Feed in addition to RSS; low priority, RSS covers the common readers.
- **Image sitemap and IndexNow.** Low priority; evaluate the benefit for small websites first.

## Code quality

- **Footer bottom row with many links.** When the footer links or the version and “Built with Sproutsite” credits wrap, the `·` separators start the new line and the credits column breaks into two centered lines. Seen in all three themes on the theme demos: on desktop with seven bottom links (before 0.1.7 grouped them), and still on mobile at 390 px, where “Demo version” starts with a lone `·`. Fix in `Footer.css` (base theme), for example by drawing separators only between items on the same line or using a gap without separators; check sproutsite.dev and the starters afterwards. Needs a Sproutsite patch release.

- **Guard component docs in the MCP export.** Extend `scripts/verify-mcp-export.ts` so every page mapped in `tools/mcp-export/snapshot.ts` must contain at least one code example with the component import; today the check only ensures that pages are exported.
- **Split `validateMdxLayout`.** Step 1 (counters → set) is done. Next: generate the 16 import patterns from a table, then one validator per component.
- **Further locales.** Step 1 (central `locales.ts`) is done. Next: derive file suffixes from `i18n.locales`, generalize validation, sitemap, error pages and theme messages, and test with a third locale fixture.
- **Unused dev dependencies.** `vitest` (only an optional Storybook peer) and `@playwright/test` are not imported; check `@storybook/builder-vite` with `npm run build:storybook` before removing anything.
- **Split `scripts/test-a11y.ts`** (about 1,800 lines) into modules per check area without changing its output.
- **Remove the `css-what` override.** `package.json` overrides `css-what` with `^8.1.0` because `svgo` 4.1.0 (via Astro) still requires the vulnerable `css-what` 7. _Blocked until_ a `svgo` release depends on `css-what` 8.1.0 or later; then remove the override, run `npm audit` and update “Dependency security” in `CONTRIBUTING.md`.
