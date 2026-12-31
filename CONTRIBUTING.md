# Contributing to Sproutsite

Thank you for helping improve Sproutsite. This file is the reference for working on the Sproutsite repository itself: all commands, demo settings, maintenance tasks and implementation notes.

If you want to build your own website with Sproutsite, start with the [README](README.md) and the [documentation](https://sproutsite.dev/documentation/) instead. The online [contributor guide](https://sproutsite.dev/documentation/getting-started/contributing/) walks you through a first change step by step, and [`AGENTS.md`](AGENTS.md) contains the binding rules for coding agents and contributors.

## Guides and reference

The guides on sproutsite.dev explain how to do a task, in English and German. This file lists the details you look up while doing it.

| Task                                        | Step-by-step guide                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Set up the checkout and make a first change | [Set up your checkout](https://sproutsite.dev/documentation/getting-started/contributing/local-setup/) · [Your first contribution](https://sproutsite.dev/documentation/getting-started/contributing/first-contribution/)                                                                                                    |
| Understand the repository                   | [Repository architecture](https://sproutsite.dev/documentation/getting-started/contributing/architecture/) · [Content and routing](https://sproutsite.dev/documentation/getting-started/contributing/content-and-routing/)                                                                                                   |
| Work on components and the theme            | [Components and public props](https://sproutsite.dev/documentation/getting-started/contributing/components/) · [Theme and component styles](https://sproutsite.dev/documentation/getting-started/contributing/theme-and-styles/) · [Storybook](https://sproutsite.dev/documentation/getting-started/contributing/storybook/) |
| Check a change and open a pull request      | [Checks and pull requests](https://sproutsite.dev/documentation/getting-started/contributing/quality-checks/) · [Accessibility and keyboard checks](https://sproutsite.dev/documentation/getting-started/contributing/accessibility/)                                                                                        |
| Test the installed package                  | [Test the installed package](https://sproutsite.dev/documentation/getting-started/contributing/package-compatibility/) · [Automate repository checks](https://sproutsite.dev/documentation/getting-started/contributing/continuous-integration/)                                                                             |
| Edit documentation, images or translations  | [Documentation and illustrations](https://sproutsite.dev/documentation/getting-started/contributing/docs-and-images/) · [Languages and translations](https://sproutsite.dev/documentation/getting-started/contributing/translations/)                                                                                        |
| Work with a coding agent                    | [Coding agents in the repository](https://sproutsite.dev/documentation/getting-started/contributing/coding-agents/)                                                                                                                                                                                                          |

When you change a command or a check, update the command list below and keep the guides limited to the commands their task needs.

## Set up the repository

Node.js 24 LTS or later is required. `.nvmrc` pins Node.js 24.22.2 for local development.

```sh
git clone https://github.com/sproutsite/sproutsite.git
cd sproutsite
npm ci
npm run dev
```

The dev server deliberately starts with `--force`, so changes to Content Collections, MDX components, and local package files are checked without an outdated Astro content cache.

The running demo documents itself at `/documentation/` (German: `/de/dokumentation/`): it contains setup, the content contract, layout components, theme, checks, and local package use. The visible [showcase](https://sproutsite.dev/showcase/) instead collects component examples.

## Commands

All commands run from the repository root.

### Preview and build

| Command                   | What it does                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`             | Starts the demo website with documentation and Showcase.                               |
| `npm run preview:themes`  | Builds the demo in all three official themes and serves them on ports 4331 to 4333.    |
| `npm run build`           | Validates content, builds the demo to `dist/` and checks links and metadata.           |
| `npm run build:demo`      | Builds once with the base path `/demo/`.                                               |
| `npm run preview`         | Serves the finished build.                                                             |
| `npm run storybook`       | Starts the isolated component workshop on port 6006.                                   |
| `npm run build:storybook` | Builds Storybook to `storybook-static/`.                                               |
| `npm run dev:starter`     | Generates and previews a starter website; see [Starter templates](#starter-templates). |
| `npm run build:starter`   | Generates and builds a starter website.                                                |

Storybook does not need service keys. `.storybook/main.ts` sets the internal `SPROUTSITE_SERVICE_KEYS=optional`, so the Google Maps story shows its placeholder with a missing-key note when `.env` has no `GOOGLE_MAPS_EMBED_KEY`. Website builds never set this variable and still stop without the key.

### Checks and tests

| Command                  | What it does                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| `npm run format`         | Formats the project sources with Prettier.                                                   |
| `npm run format:check`   | Checks the formatting without changing files.                                                |
| `npm run test:source`    | Rejects project-owned JavaScript source files.                                               |
| `npm run validate`       | Checks the content contract only.                                                            |
| `npm run check`          | Checks the content contract, Astro and TypeScript.                                           |
| `npm test`               | Runs the unit tests in `tests/`.                                                             |
| `npm run test:a11y`      | Builds the demo, then checks axe rules, keyboard focus and page width on mobile and desktop. |
| `npm run test:starter`   | Builds and checks all four starter variants.                                                 |
| `npm run test:package`   | Installs the local npm archive in a fresh website project and builds it.                     |
| `npm run pack:check`     | Lists the files `npm pack` would include.                                                    |
| `npm run prepublishOnly` | Runs all publication checks without publishing.                                              |

`test:a11y` checks every generated page. With 194 routes in December 2026, a full run took about 10 to 15 minutes on a developer laptop, including the build. To check only some pages, set `SPROUTSITE_A11Y_ROUTES` to a comma-separated list of routes, for example `SPROUTSITE_A11Y_ROUTES=/faq/,/de/faq/ npm run test:a11y`. To check another official theme, set `SPROUTSITE_THEME`, for example `SPROUTSITE_THEME=minimal npm run test:a11y`; checks of the transparent overlay header are skipped for Minimal, which keeps a solid header.

### Forms, MCP and assets

| Command                           | What it does                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run serve:forms`             | Runs the Showcase form service on loopback port 4372.                                                          |
| `npm run test:forms`              | Sends test submissions to `https://api.sproutsite.dev`; needs `FORM_TEST_KEY` in `.env`.                       |
| `npm run test:contact`            | Tests the contact form against a local SMTP fixture, as in CI.                                                 |
| `npm run export:mcp`              | Exports documentation and Showcase as a validated JSON artifact to `artifacts/mcp/`.                           |
| `npm run branding:generate`       | Regenerates the Sproutsite logo and icons, then the starter assets; see [Branding sources](#branding-sources). |
| `npm run starter-assets:generate` | Regenerates the neutral starter assets and their manifest.                                                     |

Storybook is a local developer tool and not part of the published website. It renders the existing `.astro` components with the default Sproutsite theme. Stories live in `stories/`, use TypeScript, and directly import their corresponding component. The initial set covers `Button`, `Badge`, `Alert`, `Card`, and `ContentImage`; add a story whenever a reusable component or meaningful variant is introduced. The [Storybook guide](https://sproutsite.dev/documentation/getting-started/contributing/storybook/) describes the workflow.

`npm run build:demo` sets `SPROUTSITE_BASE=/demo/` only for that command; `src/content/site.yaml` remains unchanged. The product website uses `https://sproutsite.dev`; consumer projects must configure their own production URL. Before deployment, check indexability and any staging protection. `robots.txt` is not access control.

The product identity is consistently Sproutsite: package imports use `sproutsite/*`, public helpers use `createSproutsiteCollections()`, `createSproutsiteConfig()` and `getSproutsiteStaticPaths()`, and theme classes use the `ss-` prefix. Update local consumers' dependency, imports, environment variables and custom theme overrides together.

## Demo website settings

The demo at sproutsite.dev uses a few local settings that website projects configure differently.

### Search

For a website created with create-sproutsite 0.4.0 or later, see the [website search guide](https://sproutsite.dev/documentation/getting-started/your-website/search/) to enable search and publish its index.

The Sproutsite website enables search with `search.enabled: true` in `src/content/site.yaml`. Click the magnifying glass in the navigation to search the website in the active language. The build creates the Pagefind bundle in `dist/pagefind/`. Deploy it with the rest of `dist/`.

If the production server sets a Content Security Policy, include `'wasm-unsafe-eval'` in `script-src` so Pagefind can run WebAssembly. [Pagefind hosting requirements](https://pagefind.app/docs/hosting/)

For local testing, run `npm run build`, then `npm run dev` or `npm run preview`. The dev server reads the most recent index from the build directory. After editing indexed content, rebuild and reload the page. Use the same base path for the build and preview. The index is generated and can be rebuilt from the source and lockfile.

### Statistics

The demo's statistics settings are private and not committed. Put the `statistics` block in `src/content/site.local.yaml` and the German `privacyPolicy` and `description` in `src/content/site.de.local.yaml`. Both files are ignored by Git and overlay `site.yaml` and `site.de.yaml`. Without them, `npm run dev` shows no banner and a marked example host in the privacy policy, and `npm run build` stops because the privacy policy names the Matomo host from these files, as it does for missing `.env` details. CI copies synthetic versions from `.github/fixtures/`. The fields are the same as in a website's `site.yaml`, see the [cookie banner guide](https://sproutsite.dev/documentation/getting-started/your-website/cookie-banner/).

```yaml
# src/content/site.local.yaml
statistics:
    privacyPolicy: /privacy-policy/
    description: With your permission, Matomo records which pages you visit and what you search for. Matomo sets analytics cookies for this purpose.
    services:
        - id: matomo
          name: Matomo
          provider: matomo
          url: https://matomo.example.com/
          siteId: '1'
```

```yaml
# src/content/site.de.local.yaml
statistics:
    privacyPolicy: /datenschutz/
    description: Mit deiner Zustimmung erfasst Matomo, welche Seiten besucht und welche Begriffe gesucht werden. Dafür setzt Matomo Statistik-Cookies.
```

Add `enabled: false` to the `statistics` block in `site.local.yaml` to turn off the banner and all services in dev and build. Restart the dev server or rerun the build to apply changes. To migrate a deployment that still uses `src/site-scripts/consent/services.json` and `STATISTICS_ENABLED`, create both local files on the deployment system before the next build, then remove `services.json`, its adapter files and `STATISTICS_ENABLED`. The demo's privacy policy describes Matomo; add your GA4 details there before enabling GA4 on a published copy.

The dev server uses the same consent flow as the build. After you allow analytics, it loads the configured services. Use **Privacy settings** in the footer to change your decision.

### Legal details

The legal-notice pages read operator details from a local `.env`. Copy `.env.dist` to `.env` and enter your details before running `npm run build`. `.env` is ignored by Git; `.env.dist` contains example values for version control. Without `.env`, `npm run dev` displays clearly marked sample details. Builds of pages using `LegalIdentity` reject a missing file, incomplete/invalid fields, or the sample name, email and LinkedIn profile. The starter templates opt in to `legalPlaceholders: 'warn'` instead, which builds marked examples and warns; keep this repository on the default. Consumer websites without this component do not require these variables. Generated HTML intentionally contains the legal details for publication.

```sh
cp .env.dist .env
```

Required keys: `LEGAL_NAME`, `LEGAL_STREET`, `LEGAL_POSTAL_CODE`, `LEGAL_CITY`, `LEGAL_COUNTRY` (two-letter country code), `LEGAL_EMAIL`; `LEGAL_PHONE` (international format with `+`) and `LEGAL_LINKEDIN` are optional. The component reads only `.env`, not `.env.local` or inherited shell variables, so the validated file and rendered identity stay consistent. Restart the dev server after editing `.env`.

Import `{ LegalIdentity }` from `sproutsite/components` in MDX: `<LegalIdentity />` renders address/contact cards; `part="controller"` omits LinkedIn for the privacy policy, `part="name"` inserts the operator's name, and `part="email"` renders a mailto link. The component reuses Columns and Feature. Node's native `.env` parser reads the values server-side; unrelated environment variables are not included in the output. There is no Markdown variable substitution.

The privacy policy additionally uses `{ PrivacyInfrastructure }` from the same export. Its default `part="hosting"` shows the provider and server location. `part="log-size-limit"`, `part="log-retention"` and `part="email-retention"` render the configured size, log period and email period. Fill the `PRIVACY_HOST_*`, `PRIVACY_SERVER_*`, `PRIVACY_LOG_SIZE_LIMIT_MIB` and `PRIVACY_EMAIL_RETENTION_MONTHS` keys documented in `.env.dist`; builds using this component reject missing, invalid or unchanged example hosting data. Sites without this component do not need these fields.

Leave `PRIVACY_LOG_RETENTION_DAYS` empty until a time-based policy is implemented. Empty means an unresolved-period notice, not zero-day retention. A number applies to the configured nginx access/error logs and shared Traefik operational/error logs during normal operation. It is not a blanket commitment for all server data or stopped-service periods. The demo describes hourly rotation, five-minute age cleanup and deferred cleanup on the next start. Operational details: nginx maintenance failures are exposed through a healthcheck; Traefik's Copytruncate rotation can lose individual diagnostic entries. External copies and backups still need separate retention verification. `PRIVACY_LOG_SIZE_LIMIT_MIB` is the approximate additional size limit in MiB, independently of age-based deletion. These fields document actual operation; they do not configure deletion.

`PRIVACY_EMAIL_RETENTION_MONTHS=6` records a chosen maximum for completed ordinary inquiries in the active mailbox, not a universal statutory period or an automatic mailbox rule. Verify retention of any copies/backups separately. Review the hosting data-processing agreement where applicable; this repository does not assert that a contract has already been concluded.

## Starter templates

After installing the repository dependencies, preview a starter in its own Astro project:

```sh
npm run dev:starter -- --language en
npm run dev:starter -- --language de
npm run dev:starter -- --language de --bilingual
npm run dev:starter -- --language en --bilingual
npm run dev:starter -- --language en --theme minimal
npm run build:starter -- --language de
npm run build:starter -- --language de --bilingual
```

The starter defaults to English and the Default theme and uses port 4322 for development. `--theme minimal`, `--theme immersive`, `--theme warm`, `--theme studio` or `--theme tech` sets `theme` in the generated `src/content/site.yaml`. Like the theme demos, the preview shows the monochrome Sproutsite symbol in the theme's primary color as logo and favicons, with a lighter tint over dark surfaces and in a dark color scheme (`scripts/theme-branding.ts`). The starter templates and `npm run test:starter` keep the neutral branding that new websites receive. Follow the URL printed by Astro. Use `--port 4323` to run a second starter alongside it. Each command generates a fresh project under ignored `artifacts/starter/` and prints its path. The build writes to that project's `dist/`.

For bilingual previews, `--language` selects the default language at `/`. With `de`, the About page switches between `/ueber-uns/` and `/en/about/`. With `en`, it switches between `/about/` and `/de/ueber-uns/`. The preview combines both sets of content with the route and site settings in `starters/website/de-en/` or `starters/website/en-de/`. The published generator supports the same options through `npm create sproutsite@latest`.

Edit the shared and locale-specific files under `starters/website/`, then rerun the command to regenerate the starter. Sproutsite maintains these templates and the neutral artwork in `src/package/starter-assets/`. The generator imports both from a pinned Sproutsite commit. The preview copies the repository's agent instructions for Codex and Claude Code. Its Sproutsite dependency points to this checkout, so theme and component updates use Astro's live reload with the repository's existing dependencies. The existing `npm run dev` serves the full demo and Showcase independently.

The starter templates and generated previews are excluded from the Sproutsite npm package.

Run `npm run test:starter` to build all four local starter variants and check their HTML and files. The command prints `PASS` or `FAIL` for each variant. It checks the homepage languages, bilingual links on the home and About pages, the logo, favicon, and hero and footer images, and the search controls and index. It also checks a build with search disabled. Build output stays under `artifacts/starter/`. Use `npm run dev:starter` when you want to inspect the design in a browser.

### Copyable starter assets

`src/package/starter-assets/public/` is the single neutral source for new websites and the theme's fallback icons. It contains a document-symbol logo, light/dark-compatible variant, SVG/ICO/PNG favicons, Apple/app icons, a 1200×630 sharing image, and coordinated hero and footer backgrounds. The unchanged Apache-2.0 license and attribution notice are included in the copyable directory. The product demo assets are separate.

Resolve the public `sproutsite/starter-assets` package export to find `manifest.json`. Its version-1 contract includes `publicDirectory`, exact file paths and SHA-256 hashes, a ready-to-merge `branding` object, English/German sharing-image alternative text, and an optional hero-image copy mapping for Astro's local `image()` schema. See [the starter asset contract](src/package/starter-assets/README.md) for a Node/TypeScript example. The asset set is included in the npm archive; no additional package or runtime service is needed.

Run `npm run starter-assets:generate` after editing the starter's vector sources or replacing a background in `public/images/`. It regenerates the branding derivatives and refreshes the manifest hashes. The separate `create-sproutsite` generator imports the shared starter templates and copies the public files byte for byte, including LICENSE.txt and NOTICE.txt, from a reviewed Sproutsite commit. The initializer ships those copies, so creating a website with `--no-install` requires no asset downloads. See [the handoff](docs/create-sproutsite-starter-handoff.md) for the next import.

## Branding sources

The Sproutsite demo uses the same configuration with its own files in `public/branding/`. Source artwork remains in `src/themes/base/assets/branding/`; `npm run branding:generate` reproduces it and synchronizes the demo's public copies, then regenerates the neutral starter set. It also writes `docs/assets/github-social-preview.png` (1280 × 640), the social preview of the Sproutsite repositories; upload it manually under each repository's **Settings → General → Social preview**. The README shows the main logo from `public/brand/` with a `<picture>` element: `sproutsite-logo-horizontal-dark.svg` for GitHub's dark theme and `sproutsite-logo-horizontal-light.svg` otherwise, which npmjs.com also displays. It loads both from the `main` branch through `raw.githubusercontent.com`, so a change appears on GitHub and npmjs.com once it is pushed, without a deploy.

Brand colors are separate `--color-brand-*` tokens in `styles/foundation/tokens.css`; the existing semantic UI palette is unchanged. Run `npm run branding:generate` after changing the vector geometry or brand tokens, then `npm run format`. The TypeScript generator uses `fontkit` and `sharp` only during development. Its local source font is `scripts/assets/figtree/figtree-variable.ttf` from the [official Figtree distribution](https://github.com/google/fonts/tree/main/ofl/figtree), covered by the adjacent SIL Open Font License. The generator also writes the downloads of the sproutsite.dev Logos & Downloads page to `public/brand/` and their previews to `src/content/pages/logos/_assets/`. Generated assets are committed and ordinary builds do not regenerate or download them.

Website projects configure their own logo, icons and sharing image in `site.yaml`; see the [branding guide](https://sproutsite.dev/documentation/getting-started/your-website/branding/).

## Test a local package

When testing changes to the library, create an archive in the Sproutsite repository:

```sh
npm pack
```

Use the filename printed by npm. In your separate consumer project, replace the registry installation command with:

```sh
npm install /absolute/path/to/sproutsite-VERSION.tgz astro@^7.4.12 @astrojs/mdx@^8.1.6
npm install --save-dev @astrojs/check typescript
```

Replace `VERSION` with the packed version, then follow the same configuration and content setup above. The archive contains the library and default theme, not the demo content, repository scripts, or Storybook. Install it in a separate directory rather than into the Sproutsite checkout.

## Documentation export for MCP

From this framework checkout, run `npm run export:mcp` to validate and export documentation and showcase content to ignored `artifacts/mcp/`. The artifact contains `snapshot.json`, its generated `schema.json`, LICENSE, NOTICE and third-party notices. It includes configured English/German pages, normalized Markdown, examples, tables, capability notices, source hashes and a public component-to-document index. It records the Sproutsite version and Git provenance. MDX components and expressions are not executed, private legal settings are not required and `dist/` is untouched.

The separate `sproutsite-mcp` project validates a pinned artifact and loads it from a read-only mount at startup. The export stays local, and consumer npm packages omit the exporter and its data. See the [export data contract](docs/mcp-export.md), [live snapshot update guide](docs/deployment/mcp-snapshot.md), and bilingual [package guide](https://sproutsite.dev/documentation/package/).

## Checks before a pull request or release

Pull requests run **Website checks** in GitHub Actions. Changes to package files, the framework, themes, starter templates, or their build and test configuration also run **Package and starter checks**. Open the **Checks** tab on the pull request to see the individual results. You can run both package and starter suites locally with `npm run test:package` and `npm run test:starter`.

Run `npm run test:package` to test the actual npm archive in a fresh consumer project. It checks package metadata/version consistency, required exports and license files, and exclusion of demo/development files. It then installs the local tarball (not a registry package named Sproutsite), runs Astro/TypeScript checking, and builds the consumer for `/` and `/demo/`. The fixture exercises English/German routes, a Markdown section, an MDX accordion with a Lucide icon, theme CSS and fonts, version display, error documents, manifest, and multilingual sitemap. It also verifies that the installed library is a real copy rather than a symlink to this checkout. Missing and asset-only blogs must build without optional-blog warnings. A temporary Astro dev server then checks adding, editing and removing the first article without a restart, and is stopped after the test.

The test uses `scripts/fixtures/package-consumer/`, pins its direct Astro/MDX/checking dependencies to versions in the repository lockfile, and lets npm resolve the library's published dependency ranges. npm may need network access and uses its normal cache. Temporary files are removed after success and retained with their path printed after failure. Lifecycle scripts are suppressed during packing and installation to prevent recursive publication checks and ensure the archive already contains everything it needs. During `npm publish --dry-run`, the nested checks still create and install a real local archive; only their child processes override the inherited dry-run setting, so the outer publication remains a dry run.

`npm run prepublishOnly` runs formatting, TypeScript-source enforcement, content/Astro checking, unit tests, the demo build/output checks, and the consumer installation test. npm runs this gate automatically before publishing from this repository; any failing command stops the sequence. Neither running the gate manually nor running the package test publishes anything. A normal `npm pack` remains separate from this gate. Run the existing Storybook and accessibility checks as well when changing components or interactions. Do not bypass the gate with `--ignore-scripts` when publishing; publishing an existing tarball also requires checking that exact artifact beforehand.

## Dependency security

Reviewed on 2026-12-22. This repository tests with Astro 7.5.2. The package's peer range still starts at 7.4.12, which includes the fixes for [dynamic-tag attribute injection](https://github.com/advisories/GHSA-mh32-jxcr-mh9f) and the [Node image endpoint path issue](https://github.com/advisories/GHSA-r3h5-4585-7x3w). The default Sproutsite website uses static output without the Node adapter, but the supported Astro range excludes those affected versions regardless. Astro 7.4.12 does not build with `@astrojs/vite-plugin-astro` 0.1.5, released together with Astro 7.5.0; a fresh install of Astro 7.5.0 resolves a compatible combination.

`npm audit` reports no vulnerabilities for this repository. Astro depends on `svgo` 4.1.0, which still requires `css-what` 7 through itself and `css-select` 6. `css-what` 7 is affected by [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) and [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff), fixed in 8.1.0. The `overrides` entry in `package.json` installs `css-what` 8.1.0 here: its public API is unchanged, and Node 24 loads the ESM-only package from `css-select`'s CommonJS build. `css-select` 6 also requires `domutils` 3, which is affected by [GHSA-42h4-gpjh-8xhf](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [GHSA-qx47-vpjg-465w](https://github.com/advisories/GHSA-qx47-vpjg-465w), [GHSA-f3vc-4w2g-4762](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [GHSA-5pwf-qwq7-cwxj](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj) and [GHSA-pvqx-4ghw-x6gp](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp), fixed only in the 4.1 line. The override `^4.1.2` installs it the same way; `svgo` passes its own tree adapter to `css-select`, and its selector plugins (`inlineStyles`, `removeAttributesBySelector`) were checked with it. Sproutsite configures no SVG optimizer, so `svgo` does not run in its builds. npm applies `overrides` only to the root project, so website projects still see these reports until `svgo` updates its dependencies. Remove both overrides then. The earlier picomatch report (GHSA-fc5q-39xc-vjpf) no longer appears. `@tailwindcss/typography` 0.5.20 still requires exactly `postcss-selector-parser` 6.0.10, which is affected by [GHSA-rj75-hqrm-r3gf](https://github.com/advisories/GHSA-rj75-hqrm-r3gf). The `overrides` entry `^6.1.5` installs the fixed 6.x line, which receives later 6.x fixes but not the untested 7.x major. Remove it once `@tailwindcss/typography` requires a fixed version. The website update guide explains both overrides for website projects. The `semver` ReDoS report ([GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6)) is fixed by `semver` 7.8.6 in the lockfile; website projects receive the fix with a fresh install or `npm update`.

These findings concern Node-based tooling. Deploying `dist/` does not deploy a Node runtime or its npm dependencies. The static output does not eliminate the need to review build inputs and development tooling, and this project does not claim the dependency tree is free of vulnerabilities. Recheck `npm audit` after upstream patches are published. Do not use `npm audit fix --force` without reviewing the proposed changes; its current suggestions include incompatible Astro/MDX downgrades.

## Implementation notes

These notes explain how parts of the library work internally. User-facing behavior is documented on sproutsite.dev.

### Lucide icon names

Lucide occasionally renames icons in minor releases, and Sproutsite allows compatible `@lucide/astro` updates. `src/lib/sproutsite/lucide-aliases.ts` maps names that were canonical in a supported Lucide version to their new names. The Icon component renders the new icon and warns once per name and page during the build, so existing websites keep building. After raising `@lucide/astro`, compare the canonical exports of `node_modules/@lucide/astro/src/icons/index.ts` with the previous version and add every name that disappeared, mapped to the replacement in its `@deprecated` note in `src/aliases/aliases.ts`. `tests/lucide-aliases.test.ts` checks the mapping against the installed package. Remove entries only in a breaking release and note them in `CHANGELOG.md`.

### Links

Use `class="ss-link--icon-only"` on links that display only an icon, together with a meaningful accessible name. This suppresses the CSS arrow while retaining the link's target and relationship attributes. Footer social links use this class.

Any link with `target="_blank"` must include both `noopener` and `noreferrer` in `rel`, even for same-origin destinations. Button and Markdown rendering preserve other relationship tokens while adding these protections. The repository's `npm run build` verifies all generated HTML pages and reports unsafe native anchors with their file and destination. It also rejects duplicate HTML attributes before the parser discards them, reporting the file and position. This requirement also applies when automatic external new tabs are disabled and a new tab is explicitly requested.

### Header

Below 72rem, the header uses a hamburger button and a fullscreen native `<dialog>`. It reuses the same configured navigation, with an inline language selector and full-width CTA. A compact language selector also remains available in the closed header when configured. Native modal focus handling, Escape, localized open/close labels, scroll locking, and desktop resize restoration are supported. Without JavaScript, the ordinary wrapping navigation remains accessible. The desktop layout is unchanged.

### Tables, theme samples and code structure

This MDX component requires the Sproutsite configuration: a small rehype transform adds the caption, column-header scopes, and optional row marker to Astro's existing table AST. Validation uses `remark-gfm` to inspect the same Markdown table structure. No custom table parser or browser JavaScript is needed. Plain Markdown tables remain supported; `/showcase/tables/` demonstrates the enhanced component.

`FoundationSample` is a fixed visual theme specimen exported from `sproutsite/components`. Its required `kind` prop accepts `colors`, `type`, `spacing`, `radius`, `shadow`, or `focus`; it accepts no other props or children. For example, `<FoundationSample kind="colors" />` displays labeled swatches using the actual theme variables. It illustrates the theme rather than providing a general layout language. `/showcase/foundations/` contains live specimens and usage/CSS examples; the detailed token reference lives on `/documentation/theme/`.

The small reusable content and URL logic lives in `src/lib/sproutsite/`. It knows neither demo text nor Tailwind or DaisyUI classes. The shared base of the official themes lives in `src/themes/base/` and includes the layout, header, hero, sections, and footer. DaisyUI is actively used there for navigation and theme elements. Default, Minimal, Immersive and Warm add their own look in `src/themes/<name>/styles/theme.css`.

A small build-time Vite CSS entry imports the unchanged theme entry followed by the configured files. Astro/Vite retain responsibility for compilation, asset URLs and HMR; no stylesheet registry or browser script is added.

Internally, the shared layout uses two private [Node package imports](https://nodejs.org/api/packages.html#subpath-imports) with default targets. Configured replacements use standard [Vite aliases](https://vite.dev/config/shared-options.html#resolve-alias), then Astro compiles the selected files normally. There is no browser-side resolver or component registry. Website components must use the public default exports rather than the private `#sproutsite/` aliases.

The shared style entry point is `src/themes/base/styles/base.css`. It documents the import order and remains the only central import of the base; each official theme adds one `theme.css` after it. Compare the demo in all six official themes with `npm run preview:themes` (it builds Default, Minimal, Immersive, Warm, Studio and Tech one after another into ignored `artifacts/themes/`, which takes about five minutes, and serves them on ports 4331 to 4336; rerun it after a change, there is no live reload; `npm run preview:themes -- minimal` builds only the named themes), preview a single theme with `SPROUTSITE_THEME=minimal npm run dev` or `SPROUTSITE_THEME=immersive npm run dev`, and a starter with `npm run dev:starter -- --theme minimal`. Global foundations live in `styles/foundation/`, semantic content variants in `styles/themes/`. Components follow Atomic Design: `atoms/`, `molecules/`, `organisms/`, and `layout/` for technical layout primitives. Every visible building block is organized locally as a pair, for example `components/organisms/Header/Header.astro` and `components/organisms/Header/Header.css`; `layouts/PageLayout/` follows the same pattern. Theme-owned classes begin with `ss-`, for example `ss-header` and `ss-header__inner`. The descriptors are named `default`, `minimal`, `immersive`, `warm`, `studio` and `tech`; the internal base is `base`. The shared DaisyUI theme is named `sproutsite`, is intentionally light, and centrally defines semantic DaisyUI tokens, font sizes, spacing, radii, and shadows in its theme and foundation files.

### Accordions

Native details/summary provides keyboard operation. A small processed TypeScript module scopes single-open behavior to each group and closes open items when clicking noninteractive answer areas. Links, buttons, and text selection remain usable. Without JavaScript, headings still toggle items; whole-answer closing and single-open grouping are progressive enhancements. Do not nest Accordion groups. Custom colors need their own contrast review. See `/showcase/accordions/` for bilingual live examples and Storybook's Molecules/Accordion and Molecules/AccordionItem for controls.

### Sitemap and robots.txt

The configured Astro build generates `dist/sitemap.xml` using the official Astro sitemap integration. It lists every regular page and blog article with its absolute canonical URL, `lastmod`, and reciprocal `xhtml:link` language alternatives. Translations are matched by content identity, including different URL segments such as `/documentation/` and `/de/dokumentation/`; missing translations are not replaced with homepage links. `x-default` points to the existing default-language version. Error pages are excluded.

`lastmod` uses the latest Git commit touching a page's source directory or applicable site configuration. Local edits and untracked sources use their file modification timestamps when later. The blog overview considers article metadata. Without available Git history, source modification times are the fallback; preserve meaningful timestamps in exported source archives. These dates describe content/configuration changes, not every rebuild or a full dependency/theme change audit.

When the generated URL list fits in one file, only `sitemap.xml` is emitted: the build renames Astro's `sitemap-0.xml` and removes the redundant index. If Astro splits a very large site into multiple chunks, `sitemap.xml` becomes the index and the required numbered files remain. The document head links to `/sitemap.xml`, respecting the configured deployment base. No custom XML serializer is used.

The demo's native Astro endpoint `src/pages/robots.txt.ts` generates `dist/robots.txt` with an absolute `Sitemap:` URL derived from Astro's `site` and `BASE_URL`. It allows crawling and requires no server runtime. Website projects can add the same endpoint as documented in the [SEO guide](https://sproutsite.dev/documentation/getting-started/your-website/seo/); the library does not override a website's crawl policy. Crawlers read robots.txt at the domain root. For a subpath deployment, add the sitemap URL to the host's root robots.txt; a file served only below that subpath is not sufficient.

### Structured data

The shared HTML document prerenders one JSON-LD graph from existing website and page data. Every indexable page has `WebPage` metadata with its title, description, canonical URL and active language. The default-language homepage also defines `WebSite` using the configured name, production URL, base and enabled languages. Translated pages reference the same website identity; they do not introduce separate websites.

Blog articles additionally define `BlogPosting` with the visible hero headline, description, `pubDate`, language and an absolute URL for the generated article image. Its `mainEntityOfPage` points to the corresponding `WebPage`. The article image is optimized by Astro. No publisher, rating or modification date is inferred. Error documents marked `noindex` have no JSON-LD. This output is shared across themes and consumer installations and contains no fixed Sproutsite identity.

JSON-LD is inert JSON in a `script` element with type `application/ld+json`, not an executable browser script. Its serializer escapes `<` so content cannot close the element. Check published markup with the [Schema.org validator](https://validator.schema.org/) and, for Google-supported result types, the [Rich Results Test](https://search.google.com/test/rich-results). Valid markup does not guarantee enhanced search results.

### LLM guide

The demo's native Astro endpoint `src/pages/llms.txt.ts` prerenders a compact English Markdown guide to `dist/llms.txt`. It describes Sproutsite and links to selected English documentation, the showcase, contributor resources and the license. It also identifies the German documentation. All website links use the configured production URL and deployment base. The guide is maintained editorially; it is not a full documentation export and does not provide separate Markdown versions of the linked HTML pages.

Website-owned `src/middleware.ts` sets the optional `App.Locals.llmsUrl` string to the absolute guide URL. The shared document renders `<link rel="describedby" href="…" type="text/markdown">` only when that value is supplied. Astro runs this middleware during prerendering, so the deployed site needs no middleware server. Installed library consumers receive neither this website's endpoint nor a discovery link by default. To publish your own guide, create your own endpoint or `public/llms.txt`, declare the optional `llmsUrl` property in `src/env.d.ts` and set it through your own Astro middleware; merge with existing middleware rather than replacing it.

This follows the voluntary [llms.txt proposal](https://llmstxt.org/). It does not control crawler access or guarantee discovery, model usage or search ranking. Keep the guide's content and links up to date when documentation changes.

### Error pages

The default theme registers standard Astro custom 404 and 500 routes. In `npm run dev`, open `/404` or `/500` to preview the corresponding error page without triggering a server failure. Unknown URLs render the custom 404 page with HTTP status 404. Both pages reuse the small Hero, header, and footer. Agent references in their playful copy are fictional; Sproutsite contains no integrated agent.

`npm run build` emits `dist/404.html` and `dist/500.html` in the default language. Each additional configured language gets flat files with a language suffix: with English as default and German enabled, `dist/404-de.html` and `dist/500-de.html`. Development previews use `/404`, `/500`, `/de/404`, and `/de/500`; the localized preview directories are not retained in the build. All error pages are marked `noindex` and excluded from the sitemap. During development, the 404 also uses German for unknown `/de/` URLs when German is configured. A static host needs its own error-document configuration, including selection of the localized file; generating HTML does not configure the server or simulate server failures. Astro renders the localized routes normally, and a small build hook moves their HTML files to the server-friendly filenames.

### Validation and limitations

A website without blog articles does not need `src/content/blog/`. Missing, empty and asset-only blog directories are handled without missing-directory or empty-collection warnings. The existing empty blog overview remains available; no page URLs are removed. Once source files exist, Astro's glob loader performs the normal loading, schema validation and content watching. A small optional-blog loader waits for the first source file using Astro's public loader watcher API; it does not create placeholders or filter diagnostics for actual content. Page rendering and language navigation query optional collections only after Astro has stored their first entry. A small internal readiness collection records this state through the public loader store API, including watcher updates; files appearing on disk alone do not imply that parsing has finished. This avoids empty-collection warnings during first-article loading and also supports a custom blog directory. The package test checks both warning-free builds and adding, editing and removing the first article without restarting the dev server, with deliberately delayed parsing to exercise requests while loading is still in progress.

The demo keeps English showcase and documentation sources in the standard files and German translations in their `.de.md`, `.de.mdx`, and `page.de.yaml` counterparts. English routes use `/showcase/` and `/documentation/`; German routes use `/de/showcase/` and `/de/dokumentation/`, including localized URL segments. Keep both versions up to date when editing examples, labels, image descriptions, or metadata. Markdown links use the source file's locale, and Button applies the active locale and deployment base exactly once. Theme messages are bundled from the local YAML files using Vite raw imports; they are not read from paths relative to generated build chunks.

The accessibility script discovers all generated page routes and checks both languages on mobile and desktop. To investigate specific pages, set `SPROUTSITE_A11Y_ROUTES` to a comma-separated list of generated routes before running `node --import tsx scripts/test-a11y.ts`; omit it for the complete run. Build verification also checks internal page and fragment targets in both languages, including under `/demo/`.

The validator checks directory association, YAML fields, file names, tones, duplicate section numbers, Markdown hierarchy, raw HTML, disallowed link protocols, internal link targets, and generated heading IDs. The build checks all generated pages, metadata, canonicals, the sitemap, and base prefixes. Project-owned program logic is TypeScript only; `npm run test:source` checks this too.

Accessibility testing automates axe, visible keyboard focus, and mobile overflow checks. It does not replace a complete WCAG 2.2 AA conformance assessment or editorial review of headings and link text.

Both the library and the separate `create-sproutsite` initializer are published to npm. The generator is maintained in its own repository with its own version and publication workflow. It creates the documented Astro setup and starter content rather than copying the framework or theme. It supports English or German, optional dependency installation, and localized editorial guidance. Bilingual starters support either language as the default, and Pagefind search is available as an opt-in feature.
