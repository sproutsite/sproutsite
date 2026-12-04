# Open tasks

Deferred follow-ups and open improvement suggestions. Add an item when work is postponed or proposed, note what blocks it, and remove it once it is done or declined. The maintenance rules are in `AGENTS.md`.

## Website content

- **About page (`/info/`) for prospects.** Rewrite as a real “About” page: idea and principles, license, maturity, and who maintains Sproutsite. Move “How a page is assembled” into the documentation. _Blocked by the maintainer:_ how openly to describe the maturity (for example “version 0.5, actively developed, one maintainer”), who is behind the project, and whether reference websites may be named.
- **FAQ: maturity question.** Add “How mature is Sproutsite and who is behind it?” once the About page information exists.
- **Lost section anchors and MCP section IDs (from a Codex review).** Compared with 0.5.44, 326 existing anchors no longer resolve although their headings are still on the same pages: renumbering Showcase sections changed the heading IDs, which embed the file number. Example: on `showcase/layout` the section is now `11-dividers` in the MCP snapshot; `08-dividers` returns no section in English or German, and the existing MCP smoke test expects exactly that ID. The two removed overview pages are covered by 301 redirects; anchors and MCP section IDs are not. Moving the Showcase intros into heroes (after that review) renumbered ten more pages: 208 further MCP section IDs from the previous snapshot changed. Decide how to keep old anchors and section IDs working (for example stable IDs independent of the file number, aliases, or restoring the previous numbering) before renumbering any further sections.
- **Showcase follow-ups.** All Showcase pages now address prospects first and keep a labeled “Details for implementation” part. When adding examples later: self-referencing anchors contain the section number and must move with it (the build reports missing fragments); pages with their own hero need no separate intro section; component checks in `scripts/test-a11y.ts` use the shared `implementation` locator instead of counting across the whole page.
- **Complete example pages in the Showcase.** The homepage button “See examples” leads to building blocks with examples, not to finished example websites. One or two complete pages of the fictional IT company (for example a homepage and a services page), assembled from the existing building blocks, would fully meet that expectation. Until then the button keeps its label.
- **German quotation marks in blockquotes.** The theme wraps blockquotes in English quotation marks (“…”) on German pages too; German typography uses „…“. Theme change in `styles/foundation/prose.css`.
- **Images for realistic Showcase examples.** The pilot uses the existing abstract illustrations. Create fitting images (for example for the fictional IT company) following `docs/assets/README.md`, with prompts and provenance recorded.
- **MCP mapping follows the component reference.** `tools/mcp-export/snapshot.ts` maps each component to a Showcase page; update it when technical component docs move.
- **Documentation structure.** Reorganize into Getting started / Guides / Reference / Contributing; move `checks`, `package` and `storybook` to Contributing; remove the duplicate publishing topic; shorten URLs and register 301 redirects for every moved page (see `AGENTS.md`).
- **Navigation decision.** After the FAQ and About rewrites, decide whether the header should link to FAQ or About.
- **Sharing image.** The alt text “Sproutsite — The Agent-first Static CMS” matches the text inside `public/branding/sharing-image.png`; update both together if the positioning should change there too.
- **Homepage “Next steps” card lengths.** The “Set up a website” card is much longer than the other three because it also holds the contributor link. Consider moving “contribute” to a plain link below the card row.
- **Homepage claim on mobile.** “website.” wraps alone on narrow screens; `text-wrap: balance` in the hero claim style would fix it (theme change).

## Code quality

- **Button hover contrast with custom theme colors (from a Codex review).** The new hover rule in `styles/foundation/links.css` forces the hero cyan text and a darkened background on filled buttons. With a valid custom palette, for example a white secondary background with navy text, Chromium renders cyan on gray at about 1.11:1. The default palette passes. Derive the hover colors from the configured button colors or check them against the configured palette instead of forcing cyan.
- **Guard component docs in the MCP export.** Extend `scripts/verify-mcp-export.ts` so every page mapped in `tools/mcp-export/snapshot.ts` must contain at least one code example with the component import; today the check only ensures that pages are exported.
- **Reproducible builds.** `Card.astro` creates tooltip IDs with `crypto.randomUUID()`, so two builds never match byte for byte. Derive stable IDs from page and position.
- **Split `validateMdxLayout`.** Step 1 (counters → set) is done. Next: generate the 16 import patterns from a table, then one validator per component.
- **Further locales.** Step 1 (central `locales.ts`) is done. Next: derive file suffixes from `i18n.locales`, generalize validation, sitemap, error pages and theme messages, and test with a third locale fixture.
- **Unused dev dependencies.** `vitest` (only an optional Storybook peer) and `@playwright/test` are not imported; check `@storybook/builder-vite` with `npm run build:storybook` before removing anything.
- **Split `scripts/test-a11y.ts`** (about 1,800 lines) into modules per check area without changing its output.
