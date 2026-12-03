# Open tasks

Deferred follow-ups and open improvement suggestions. Add an item when work is postponed or proposed, note what blocks it, and remove it once it is done or declined. The maintenance rules are in `AGENTS.md`.

## Website content

- **About page (`/info/`) for prospects.** Rewrite as a real “About” page: idea and principles, license, maturity, and who maintains Sproutsite. Move “How a page is assembled” into the documentation. _Blocked by the maintainer:_ how openly to describe the maturity (for example “version 0.5, actively developed, one maintainer”), who is behind the project, and whether reference websites may be named.
- **FAQ: maturity question.** Add “How mature is Sproutsite and who is behind it?” once the About page information exists.
- **Showcase for prospects.** Pilot with the overview (grouped by intent: introduce yourself, present offers, answer questions, get in touch, design) and the Cards page: realistic fictional examples, one sentence on when to use each, a line “How to ask your agent”. Move props, code details, component paths and Atomic Design notes to a documentation component reference. Merge `showcase/hero/` and `showcase/heroes/`.
- **MCP mapping follows the component reference.** `tools/mcp-export/snapshot.ts` maps each component to a Showcase page; update it when technical component docs move.
- **Documentation structure.** Reorganize into Getting started / Guides / Reference / Contributing; move `checks`, `package` and `storybook` to Contributing; remove the duplicate publishing topic; shorten URLs and register 301 redirects for every moved page (see `AGENTS.md`).
- **Navigation decision.** After the FAQ and About rewrites, decide whether the header should link to FAQ or About.
- **Sharing image.** The alt text “Sproutsite — The Agent-first Static CMS” matches the text inside `public/branding/sharing-image.png`; update both together if the positioning should change there too.
- **Homepage claim on mobile.** “website.” wraps alone on narrow screens; `text-wrap: balance` in the hero claim style would fix it (theme change).

## Code quality

- **Reproducible builds.** `Card.astro` creates tooltip IDs with `crypto.randomUUID()`, so two builds never match byte for byte. Derive stable IDs from page and position.
- **Split `validateMdxLayout`.** Step 1 (counters → set) is done. Next: generate the 16 import patterns from a table, then one validator per component.
- **Further locales.** Step 1 (central `locales.ts`) is done. Next: derive file suffixes from `i18n.locales`, generalize validation, sitemap, error pages and theme messages, and test with a third locale fixture.
- **Unused dev dependencies.** `vitest` (only an optional Storybook peer) and `@playwright/test` are not imported; check `@storybook/builder-vite` with `npm run build:storybook` before removing anything.
- **Split `scripts/test-a11y.ts`** (about 1,800 lines) into modules per check area without changing its output.
