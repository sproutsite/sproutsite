# Open tasks

Deferred follow-ups and open improvement suggestions. Add an item when work is postponed or proposed, note what blocks it, and remove it once it is done or declined. The maintenance rules are in `AGENTS.md`.

## Public beta roadmap

Goal for the next weeks: make Sproutsite known as a public beta, win the first independent users and collect feedback for 1.0. Work from top to bottom; each block takes about one to two weeks at roughly ten hours per week. Organic reach comes first, paid advertising last. Keep claims factual: Sproutsite is an agent-first static CMS that contains no AI agent.

Orientation for the first 90 days after the public launch, not success criteria: 100 GitHub stars, 5,000 website visitors, 10 independent users, 5 external Sproutsite websites. Real users and published websites count more than reach.

Reserve about a third of the weekly time for answering feedback once outreach starts (Block 4), so new users are not left waiting.

### Block 1 – Launch readiness (about 2 weeks)

- **Fresh-user test of the quick start.** On a clean machine or user account, follow only the README and sproutsite.dev: `npm create sproutsite@latest` in English, German and bilingual, first preview, first edit, build, deploy. Note every point where you had to guess and fix the docs. (~3 h)
- **Agent workflow test with Codex and Claude Code.** In a fresh project, let each agent change the homepage, add a page with cards, and move a page, using only `AGENTS.md`, the `sproutsite-edit-page` skill and the MCP server. Record prompts that worked; they feed the example prompts in Block 3. (~3 h)
- **Feedback channels before outreach.** Organization-wide issue forms (bug, documentation), `SECURITY.md` and `SUPPORT.md` live in the `sproutsite/.github` repository; questions and ideas go to the Q&A and Ideas discussion categories, and private vulnerability reporting is enabled in all four repositories. Still open: add a pinned Discussion “Built with Sproutsite” where people can share websites, link Q&A and issues from the README, the Contact page and the FAQ, and label a few small issues `good first issue`. (~1.5 h)
- **More real websites in the Showcase.** The section “Websites built with Sproutsite” at the end of `/showcase/` shows sproutsite.dev and benkert.life. Add further websites as one card each with a screenshot, one sentence on what the site uses and a link. _Needs:_ permission from each site owner.
- **Record baselines.** Before outreach, note in a dated private file or spreadsheet: GitHub stars, forks and traffic for the three repositories (all currently at 0 stars), weekly npm downloads of `sproutsite` and `create-sproutsite`, Matomo visitors and referrers per week, Search Console impressions. Consent-based Matomo counts only visitors who allow statistics, so treat its numbers as a lower bound. (~1 h)

### Block 2 – Directories and registries (about 1 week)

- **Astro Showcase.** Submit sproutsite.dev (and other real Sproutsite websites with permission) to https://astro.build/showcase/; check its current submission rules first. (~0.5 h)
- **Astro themes directory for the starter.** `create-sproutsite` deliberately has no `withastro` keyword: the integrations library lists packages installed into an Astro project, and a second, uncategorized entry would confuse. Starters belong in https://astro.build/themes/, which has its own submission process. Research its requirements (for example public demo, repository, screenshots, license), then decide whether to submit. (~1.5 h)
- **Other MCP directories.** Review and claim the existing Glama entry (description, logo, link to the docs). Then check which of GitHub's MCP registry, PulseMCP, Smithery and MCP.so already list the server through the official registry and submit only where needed. Use one consistent description: read-only documentation and Showcase for coding agents that build Sproutsite websites. (~2 h)
- **Awesome lists.** Check the contribution rules of awesome-astro and an established awesome MCP servers list; submit one entry each where Sproutsite fits. Skip lists that only accept projects with a minimum of stars or age until that is met. (~1 h)

### Block 3 – Demonstration and content (about 2 weeks)

- **Short screen recording first, video second.** Record a 60–90 second video: `npm create sproutsite`, one prompt to Claude Code or Codex, the changed page in the browser, the build. A muted GIF of the core moment goes into the README and the homepage; the full video goes to the blog and social posts. Use the prompts from the Block 1 agent test. (~4 h)
- **Example prompts.** The coding agents guide already contains first tasks and ideas; extend it into a short, tested prompt collection (create a page, change the hero, add cards, move a page with redirects, translate a page) for Codex and Claude Code. (~2 h)
- **Launch article “Introducing Sproutsite”.** On the Sproutsite blog (en/de): the problem, how it works, public beta status, what is missing, how to try it and give feedback. This is the link for every launch post in Block 4. (~3 h)
- **Technical articles, one every one or two weeks.** Publish on the Sproutsite blog first, then cross-post to DEV Community with `canonical_url` pointing to sproutsite.dev. Suggested order: “Building and maintaining a website with Claude Code or Codex and Astro” (one tutorial for both agents instead of two), “Why your Git repository can be your CMS”, “Do we still need a CMS in the age of AI agents?”. Write “How MCP helps coding agents edit websites” only with concrete before/after examples; do not claim reliability gains without evidence. (~3 h each)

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
- `/index.html` and `/<dir>/index.html` redirect permanently (301, relative) to `/` and `/<dir>/` on sproutsite.dev since 2026-12-15; the Nginx guide documents the rule as optional. Addresses starting with `//` or `/\` are not redirected, so the target cannot point to another domain.
- Canonicals, `robots.txt` (`Allow: /` plus sitemap), 404 for unknown URLs, visible breadcrumbs (`breadcrumbs.enabled: true` in `src/content/site.yaml`).

Open steps, in priority order:

1. **Recheck search consoles (maintainer, external, around 2026-12-28).** Bing Webmaster Tools is set up (verified by DNS CNAME, sitemap submitted 2026-12-14): check that the sitemap status is no longer “Processing” and about 198 URLs were discovered. In Google Search Console, recheck the Search Console in one to two weeks: the `www.` 404 validation, the canonical of `/showcase/heroes/big/` and `/showcase/heroes/fullscreen/` (indexing requested 2026-12-14; Google still chose the old `/showcase/hero/…` URLs from its 2026-12-05 crawl, which now redirect), and the 21 “Discovered – currently not indexed” pages. After the release with `BreadcrumbList` JSON-LD is deployed, check the new “Breadcrumbs” report under “Enhancements” and run one documentation page through the Rich Results Test.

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
- **Card for the multiple-websites guide.** `documentation/getting-started/your-website/multiple-websites/` (`/de/dokumentation/einstieg/deine-website/mehrere-websites/`) is linked only by a sentence below the cards in `11-next-possibilities(.de).mdx`, because every card there has an illustration. Generate one following `docs/assets/README.md` (for example three small website panels on a shared base), record prompt and provenance, and add the card. _Blocked by:_ the maintainer generates the image with Codex.
- **Test the homepage prompts.** The eighteen prompts (nine per language) in `src/content/pages/02-start(.de).mdx` are untested; only the earlier Wurzelwerk wording worked with Codex. Test the three prompts added on 2026-12-28 first: Taktwerk (technology company), Zeilenhof (now a SaaS product with a pricing comparison) and Prüfstein (open-source project with documentation, site search and a single hero image). Run each with Claude Code and Codex, in both languages and both image variants where practical, check that the agent uses `npm create sproutsite@latest`, placeholders instead of downloaded photos, and the requested building blocks (key figures, data table, timeline, pricing, code blocks), and adjust the shared wording if needed. After the next website deploy, test the “Existing website” prompt against https://demo-default.sproutsite.dev/: the agent needs web access (allow it in Codex), should take over pages, navigation and texts, map the design to building blocks and a theme instead of copying CSS, put legal details into `.env`, add redirects for changed addresses, download images only in the photo variant, and list what it could not take over. The homepage copy already presents them as working examples. Also align the three Showcase prompts in `showcase/select-panels/03-prompts` with the homepage wording.
- **Features page maintenance.** Update `/features/` (`/de/funktionen/`) when a release adds or removes a user-visible feature.
- **Prettier collapses lists inside components.** In the demos, `npx prettier --write` turned a Markdown list inside `PricingPlan` into one line of text once the opening tag wrapped over several lines: Prettier formats such blocks as JSX text. Blank lines after the opening tag and before the closing tag keep the list. Website projects that format their content hit the same problem. Mention the blank lines in the guide on formatting MDX content or in the component examples, and check whether the Showcase examples for `PricingPlan`, `Card` and `AccordionItem` survive formatting. (~1 h)

- **Remove the old README banner after the next release.** The README published with `sproutsite@0.8.11` on npmjs.com still loads `public/brand/sproutsite-readme-banner.svg` from `main`, so the file stays in the repository (no longer generated) until a release with the new README is published. Then delete it.
- **README images should not depend on deletable files on `main`.** npmjs.com shows each version's README with its absolute image URLs, so deleting or renaming a file on `main` breaks the logo of already published versions. Either keep README images stable on `main`, or point them at the release tag (`…/sproutsite/<version>/public/brand/…`) as part of the release step.

## Framework feature ideas

Suggestions from a feature review of version 0.6.4 that go beyond content work. Each needs the maintainer's decision; check the Versioning rules in `AGENTS.md` before shipping one.

- **Theme architecture follow-ups.** Sproutsite 0.7.0 ships Default, Minimal and Immersive on an internal base (`src/themes/base/`). Next steps:
    - **Editorial and Tech themes.** Editorial (magazine- and text-oriented) and Tech (modern, technical, high contrast) as further official themes once Minimal and Immersive have shown which parts of the base hold.
    - **Export the base for own themes.** Keep `baseTheme` internal while it still changes often; export it later as a documented starting point for independent themes (a compatible addition).
- **More Showcase components**, in priority order (proposed 2026-12-24). Each one needs a tested component, documentation in English and German, and a Showcase page. `MapEmbed` has shipped; the video reuses its click-to-load placeholder.
    1. **Video player.** Play a video file from the website itself with native `<video>`, with controls, poster image, captions (`<track>`) and no autoplay. Embed YouTube and Vimeo through the internal `ExternalContent` placeholder that `MapEmbed` uses (load after a click, “Always load” per service), with a local preview image (never from `i.ytimg.com`) and `youtube-nocookie.com` or Vimeo's `dnt=1`.
        - **Withdraw all embed permissions in one place.** Suggested with `MapEmbed`. “Always load” can be withdrawn below each loaded map. A small component for the privacy policy that lists the stored services (OpenStreetMap, Google Maps, later YouTube) and removes them with one button would make withdrawal easier to find. (~2 h)
    2. **Image follow-ups.** `ContentImage zoom`, `Gallery` and `Carousel` with the shared PhotoSwipe lightbox have shipped.
        - **Back button closes the enlarged view.** Requested by the maintainer. On phones, the browser’s back gesture or button with an open lightbox leaves the page instead of closing the picture. Push a history entry when the lightbox opens and close it on `popstate`; when the visitor closes it with the button, Esc or a swipe, remove that entry again so the next back step still leaves the page. Applies to `ContentImage zoom`, `Gallery` and `Carousel` through the shared `lightbox.ts`. Check that Astro view transitions and the browser’s scroll position are not affected. (~2 h)
        - **Carousel with a centered, larger current picture.** Requested by the maintainer. An optional layout (for example `layout="center"`) that shows the current picture larger in the middle and the neighbors on the left and right smaller and slightly in the background, for example scaled down and dimmed. It must keep the existing swipe, arrow buttons, autoplay, keyboard focus and lightbox, respect reduced motion, and keep the neighbors readable enough that they still invite a swipe. Check on phones whether the neighbors leave enough room for the current picture. (~0.5 day)
        - **Zoom for Markdown images.** Consider a `site.yaml` option that enables the enlarged view for ordinary Markdown images. Decide only after `zoom` has proven itself on real websites, because it extends the content model.

    3. **Mermaid diagrams** for documentation and blog pages. Agents write Mermaid reliably. Render them to SVG at build time rather than in the browser. Check the dependency weight first: common build-time plugins need Playwright.
    4. **Charts** (Chart.js or similar). These are needed only now and then. Prefer static SVG generated at build time over browser JavaScript. Always include the data as a table alternative for accessibility.
    5. **Smaller sections:**
        - a logo strip for customers or partners;
        - a prominent call-to-action banner;
        - an opening hours and contact card.

    Deliberately left out: modal, drawer, dock, toast, dropdown, countdown, rating, progress, loading, skeleton, swap, indicator, chat bubble and diff.

- **Leave `noindex` pages out of the site search.** Since 0.8.12, `noindex: true` in `page.yaml` removes a page from the sitemap, but the Pagefind integration in `starters/website/common/src/search/integration.ts` (and its copy in this website) still indexes it. Skip HTML files with a `noindex` robots meta tag there, update the starter guide, and verify every starter variant.
- **Sharing image per page.** An optional `page.yaml` image that overrides `branding.sharingImage` for Open Graph and Twitter Cards; blog articles could fall back to their card image. Today only the website-wide image exists.
- **Canonical override per page.** An optional absolute canonical URL for content that is also published elsewhere.
- **Built-in `robots.txt`.** Generate `robots.txt` with the sitemap entry by default, with an opt-out and room for custom rules. Today the documentation provides an endpoint example.
- **Generated `llms.txt`.** Optionally build an `llms.txt` from page titles and descriptions and set the discovery link automatically. Today websites write their own file and middleware.
- **Security header configuration.** Sproutsite cannot set headers in static output, but it could generate a configuration for administrators, like the redirect rules: Apache and Nginx snippets in `artifacts/` with HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and a Content Security Policy derived from what the website actually loads (Pagefind needs `'wasm-unsafe-eval'`, consent services need their hosts). Start with a documented baseline, then decide whether the CSP is generated.
- **SEO report after the build.** A short summary of missing or duplicate titles and descriptions, overlong descriptions and pages without a sharing image.
- **More structured data.** `Organization` or `LocalBusiness` JSON-LD from operator settings. Only from real data; do not invent values.
- **More feed formats.** Atom or JSON Feed in addition to RSS; low priority, RSS covers the common readers.
- **Image sitemap and IndexNow.** Low priority; evaluate the benefit for small websites first.
- **`npx sproutsite audit` as the first CLI command.** Proposed 2026-12-28 after a comparison with vagejs.com (`npx vage check`, `npx vage audit`). Website projects can run `npm run check` and `npm run build`, but cannot check their built pages for accessibility; only this repository has `npm run test:a11y` (Playwright and axe-core). An `audit` command would build or read `dist/`, check every page and report violations per URL. Do not rename existing commands: `check` and `build` stay Astro's commands, and website scripts stay `npm run …`. _Needs the maintainer's decision_ to change the “no custom CLI” rule in `AGENTS.md`; also decide whether Playwright becomes an optional peer dependency or the command installs a browser on first use, and document the command in English and German for the MCP export.

## Related projects

- **Favicons with the new logo for mcp.sproutsite.dev and api.sproutsite.dev.** Both landing pages, https://mcp.sproutsite.dev/ and https://api.sproutsite.dev/, still need favicons derived from the current Sproutsite logo (faceted four-module symbol). Take the symbol from `src/themes/base/assets/branding/` or the output of `npm run branding:generate`, replace the favicon files in the `sproutsite-mcp` and `sproutsite-api` repositories, and check the bundled asset paths and Traefik routes there (the API routes exact asset paths). _Needs:_ the maintainer's approval to edit those repositories, then a release and deployment of each.

## Code quality

- **Guard component docs in the MCP export.** Extend `scripts/verify-mcp-export.ts` so every page mapped in `tools/mcp-export/snapshot.ts` must contain at least one code example with the component import; today the check only ensures that pages are exported.
- **Split `validateMdxLayout`.** Step 1 (counters → set) is done. The import patterns are replaced by one list of importable components (`mdxComponents`). Next: one validator per component.
- **Further locales.** Step 1 (central `locales.ts`) is done. Next: derive file suffixes from `i18n.locales`, generalize validation, sitemap, error pages and theme messages, and test with a third locale fixture.
- **Unused dev dependencies.** `vitest` (only an optional Storybook peer) and `@playwright/test` are not imported; check `@storybook/builder-vite` with `npm run build:storybook` before removing anything.
- **Split `scripts/test-a11y.ts`** (about 1,800 lines) into modules per check area without changing its output.
- **Remove the `css-what` and `domutils` overrides.** `package.json` overrides `css-what` with `^8.1.0` and `domutils` with `^4.1.2` because `svgo` 4.1.0 (via Astro) still requires the vulnerable `css-what` 7 and, through `css-select` 6, `domutils` 3. _Blocked until_ a `svgo` release depends on fixed versions; then remove the overrides, run `npm audit` and update “Dependency security” in `CONTRIBUTING.md`.
