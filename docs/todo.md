# Open tasks

Deferred follow-ups and open improvement suggestions. Add an item when work is postponed or proposed, note what blocks it, and remove it once it is done or declined. The maintenance rules are in `AGENTS.md`.

## Website content

- **About page (`/info/`) for prospects.** Rewrite as a real “About” page: idea and principles, license, maturity, and who maintains Sproutsite. Move “How a page is assembled” into the documentation. _Blocked by the maintainer:_ how openly to describe the maturity (for example “version 0.5, actively developed, one maintainer”), who is behind the project, and whether reference websites may be named.
- **FAQ: maturity question.** Add “How mature is Sproutsite and who is behind it?” once the About page information exists.
- **Showcase for prospects: remaining pages.** The overview, Cards, the hero variants (merged under `showcase/heroes/` with redirects), Images, Features, Text and headings, Columns, Tables, Badges, Accordions, Tabs, Notices, Forms, Buttons and Navigation follow the new pattern (prospect examples with “When to use” and “Ask your agent”, then a labeled “Details for implementation” part that keeps the technical examples for the MCP server). Apply it to the last 3 Showcase pages: Look and feel (sections, foundations, icons). Self-referencing anchors in examples (such as `#05-in-page-links-…`) contain the section number and must move with it; the build reports missing fragments. Pages with their own hero need no separate intro section, because the hero already introduces the topic. Component checks in `scripts/test-a11y.ts` must use the shared `implementation` locator (sections after “Details for implementation”) instead of counting across the whole page.
- **Showcase: repeated page title.** Showcase pages without a hero show the title as H1 and repeat it as the first H2 (for example “Features” twice). An informative first heading such as “What features are for” would avoid the repetition.
- **German quotation marks in blockquotes.** The theme wraps blockquotes in English quotation marks (“…”) on German pages too; German typography uses „…“. Theme change in `styles/foundation/prose.css`.
- **Images for realistic Showcase examples.** The pilot uses the existing abstract illustrations. Create fitting images (for example for the fictional IT company) following `docs/assets/README.md`, with prompts and provenance recorded.
- **MCP mapping follows the component reference.** `tools/mcp-export/snapshot.ts` maps each component to a Showcase page; update it when technical component docs move.
- **Documentation structure.** Reorganize into Getting started / Guides / Reference / Contributing; move `checks`, `package` and `storybook` to Contributing; remove the duplicate publishing topic; shorten URLs and register 301 redirects for every moved page (see `AGENTS.md`).
- **Navigation decision.** After the FAQ and About rewrites, decide whether the header should link to FAQ or About.
- **Sharing image.** The alt text “Sproutsite — The Agent-first Static CMS” matches the text inside `public/branding/sharing-image.png`; update both together if the positioning should change there too.
- **Homepage “Next steps” card lengths.** The “Set up a website” card is much longer than the other three because it also holds the contributor link. Consider moving “contribute” to a plain link below the card row.
- **Homepage claim on mobile.** “website.” wraps alone on narrow screens; `text-wrap: balance` in the hero claim style would fix it (theme change).

## Code quality

- **Guard component docs in the MCP export.** Extend `scripts/verify-mcp-export.ts` so every page mapped in `tools/mcp-export/snapshot.ts` must contain at least one code example with the component import; today the check only ensures that pages are exported.

- **Reproducible builds.** `Card.astro` creates tooltip IDs with `crypto.randomUUID()`, so two builds never match byte for byte. Derive stable IDs from page and position.
- **Split `validateMdxLayout`.** Step 1 (counters → set) is done. Next: generate the 16 import patterns from a table, then one validator per component.
- **Further locales.** Step 1 (central `locales.ts`) is done. Next: derive file suffixes from `i18n.locales`, generalize validation, sitemap, error pages and theme messages, and test with a third locale fixture.
- **Unused dev dependencies.** `vitest` (only an optional Storybook peer) and `@playwright/test` are not imported; check `@storybook/builder-vite` with `npm run build:storybook` before removing anything.
- **Split `scripts/test-a11y.ts`** (about 1,800 lines) into modules per check area without changing its output.
