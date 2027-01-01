<h1 align="center">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/sproutsite/sproutsite/main/public/brand/sproutsite-logo-horizontal-dark.svg">
        <img src="https://raw.githubusercontent.com/sproutsite/sproutsite/main/public/brand/sproutsite-logo-horizontal-light.svg" alt="Sproutsite" width="400">
    </picture>
</h1>

<div align="center">

[![CI](https://img.shields.io/github/actions/workflow/status/sproutsite/sproutsite/ci.yml?event=pull_request&label=CI&logo=githubactions&logoColor=white)](https://github.com/sproutsite/sproutsite/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/sproutsite?label=npm&logo=npm&color=blue)](https://www.npmjs.com/package/sproutsite)
[![Node.js version](https://img.shields.io/node/v/sproutsite?label=node&logo=nodedotjs&logoColor=white&color=5FA04E)](https://www.npmjs.com/package/sproutsite)
[![License](https://img.shields.io/github/license/sproutsite/sproutsite?label=license&color=yellow)](https://github.com/sproutsite/sproutsite/blob/main/LICENSE)
[![Website](https://img.shields.io/badge/website-sproutsite.dev-0F9D8C)](https://sproutsite.dev/)
[![Documentation](https://img.shields.io/badge/docs-sproutsite.dev-0B1F3A)](https://sproutsite.dev/documentation/)

</div>

**Sproutsite — The Agent-first Static CMS**

Coding agents such as Claude Code or Codex can build a website quickly. Sproutsite gives them the structure to maintain it over time:

- Content files may only use the documented building blocks, so the design stays consistent.
- The build stops on broken links, missing fields and weak contrast, and names the file and the field.
- An MCP server gives the agent the current documentation and component reference.

Sproutsite turns Markdown files into a fast static website. It is an npm package for [Astro](https://astro.build/) and TypeScript: it brings the content model, page assembly, a ready-made design and tested building blocks. Your content stays in plain files in your own Git repository.

Sproutsite contains no AI agent and no admin backend. Astro builds static files that any web server can host.

_Plant an idea. Grow your website._

[Website](https://sproutsite.dev) · [Documentation](https://sproutsite.dev/documentation/) · [Showcase](https://sproutsite.dev/showcase/) · [Example websites](https://sproutsite.dev/showcase/examples/) · [Release notes](https://github.com/sproutsite/sproutsite/blob/main/CHANGELOG.md)

## Quick start

You need Node.js 24 or a newer LTS version and npm. Create a website in English:

```sh
npm create sproutsite@latest my-website -- --language en
cd my-website
npm run dev
```

Use `--language de` for German. For a bilingual website, add `--bilingual`; the language you choose is served at `/`, the other one at `/en/` or `/de/`.

The generator asks for a website name and whether to install dependencies. Your new project comes with its own README and with instructions for coding agents. Continue with the guide [Create your own website](https://sproutsite.dev/documentation/getting-started/your-website/).

## Add Sproutsite to an existing Astro project

```sh
npm install sproutsite astro@^7.4.12 @astrojs/mdx@^8.1.6
npm install --save-dev @astrojs/check typescript
```

Then use `createSproutsiteConfig()` in `astro.config.ts`, register the content collections and add one catch-all page route. The [manual setup guide](https://sproutsite.dev/documentation/getting-started/your-website/manual-setup/) shows every file.

## How a website is organized

Every page is a directory with a `page.yaml`. Its content is a series of numbered section files:

```text
src/content/
├── site.yaml               # name, production URL, base path, navigation, footer, colors
└── pages/
    ├── page.yaml           # title and description of the homepage
    ├── hero.md             # optional introduction at the top of the page
    ├── 01-welcome.md       # sections, shown in numerical order
    ├── 02-services.mdx     # .mdx for sections with building blocks such as cards
    └── faq/
        ├── page.yaml       # a directory with page.yaml becomes the page /faq/
        └── 01-questions.md
```

- Number sections from `01` without gaps. Each section starts with an `##` heading.
- Use `.md` for plain Markdown and `.mdx` only for the documented [building blocks](https://sproutsite.dev/showcase/).
- Delete `hero.md` to show the page title as a compact heading instead.
- German content uses the same names with `.de`, for example `page.de.yaml` and `01-welcome.de.md`.
- `npm run check` and `npm run build` report invalid files with the file name and the expected value.

The [content reference](https://sproutsite.dev/documentation/content/) describes every field.

## Common tasks

| What you want to do                            | Where to read                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a page or section                          | [Pages and sections](https://sproutsite.dev/documentation/getting-started/your-website/pages-and-sections/)                                                                                                                                                                                              |
| Change or remove the page introduction         | [Hero](https://sproutsite.dev/documentation/getting-started/your-website/hero/)                                                                                                                                                                                                                          |
| Edit navigation and footer                     | [Header and footer](https://sproutsite.dev/documentation/getting-started/your-website/header-and-footer/)                                                                                                                                                                                                |
| Set the website name, production URL and paths | [Website settings](https://sproutsite.dev/documentation/getting-started/your-website/settings/)                                                                                                                                                                                                          |
| Change colors, fonts or the logo               | [Colors](https://sproutsite.dev/documentation/getting-started/your-website/colors/) · [Typography](https://sproutsite.dev/documentation/getting-started/your-website/typography/) · [Branding](https://sproutsite.dev/documentation/getting-started/your-website/branding/)                              |
| Use cards, columns, tables and more            | [Showcase](https://sproutsite.dev/showcase/) · [Example websites](https://sproutsite.dev/showcase/examples/)                                                                                                                                                                                             |
| Publish in two languages                       | [Languages](https://sproutsite.dev/documentation/getting-started/your-website/languages/)                                                                                                                                                                                                                |
| Add search, a contact form or a blog           | [Search](https://sproutsite.dev/documentation/getting-started/your-website/search/) · [Forms](https://sproutsite.dev/documentation/getting-started/your-website/forms/) · [Blog](https://sproutsite.dev/documentation/getting-started/your-website/blog/)                                                |
| Add analytics with a consent banner            | [Cookie banner](https://sproutsite.dev/documentation/getting-started/your-website/cookie-banner/)                                                                                                                                                                                                        |
| Adjust the design with your own CSS            | [Small design changes](https://sproutsite.dev/documentation/getting-started/your-website/theme-overrides/)                                                                                                                                                                                               |
| Choose or replace the theme                    | [Choose or build a theme](https://sproutsite.dev/documentation/getting-started/your-website/custom-theme/)                                                                                                                                                                                               |
| Improve search engine visibility               | [SEO](https://sproutsite.dev/documentation/getting-started/your-website/seo/)                                                                                                                                                                                                                            |
| Publish the website                            | [Deployment](https://sproutsite.dev/documentation/getting-started/your-website/deployment/) · [Apache and Nginx](https://sproutsite.dev/documentation/deployment/)                                                                                                                                       |
| Work with a coding agent                       | [Coding agents](https://sproutsite.dev/documentation/getting-started/your-website/coding-agents/) · [MCP server](https://sproutsite.dev/documentation/getting-started/your-website/coding-agents/#mcp-server-connect-the-sproutsite-mcp-server) · [Skills](https://sproutsite.dev/documentation/skills/) |
| Update Sproutsite                              | [Updates and backups](https://sproutsite.dev/documentation/getting-started/your-website/updates-and-backups/)                                                                                                                                                                                            |

## Commands in your website project

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Starts a local preview that updates as you edit. |
| `npm run check`   | Checks content, Astro and TypeScript.            |
| `npm run build`   | Builds the static website into `dist/`.          |
| `npm run preview` | Serves the finished build locally.               |

Upload the complete `dist/` directory to your web server.

## Versions and updates

New websites depend on Sproutsite with a tilde range such as `~0.8.10`. `npm update` then installs new patch versions (`0.8.x`) with fixes and optional features. Before version 1.0, a new minor version (`0.9.0`) may require changes in your project; the [changelog](https://github.com/sproutsite/sproutsite/blob/main/CHANGELOG.md) lists what to do for each breaking change.

## Contributing

Sproutsite is developed in this repository. After cloning, the repository runs as the demo website with the full documentation and Showcase:

```sh
git clone https://github.com/sproutsite/sproutsite.git
cd sproutsite
npm ci
npm run dev
```

[`CONTRIBUTING.md`](https://github.com/sproutsite/sproutsite/blob/main/CONTRIBUTING.md) lists the development commands, demo settings, checks and implementation notes. The online [contributor guide](https://sproutsite.dev/documentation/getting-started/contributing/) walks you through a first change, and [`AGENTS.md`](https://github.com/sproutsite/sproutsite/blob/main/AGENTS.md) contains the rules for coding agents.

## Related projects

- [create-sproutsite](https://github.com/sproutsite/create-sproutsite): the generator behind `npm create sproutsite`.
- [sproutsite-mcp](https://github.com/sproutsite/sproutsite-mcp): a read-only MCP server at `https://mcp.sproutsite.dev/mcp` that gives coding agents the Sproutsite documentation and Showcase.

## License

Sproutsite is licensed under the Apache License, Version 2.0.

Copyright © 2026–2027 Björn Hempel.

See [LICENSE](https://github.com/sproutsite/sproutsite/blob/main/LICENSE) for the full license text and
[NOTICE](https://github.com/sproutsite/sproutsite/blob/main/NOTICE) for attribution information.

This declaration covers first-party source code. The maintainer has also authorized Apache-2.0 licensing of the project's branding assets, their generated icon variants and social card, and `hero-waves.svg`, to the extent he holds rights that he can license. Their AI-assisted provenance and derivation are recorded in [THIRD_PARTY_NOTICES.md](https://github.com/sproutsite/sproutsite/blob/main/THIRD_PARTY_NOTICES.md). Third-party software and fonts retain their own licenses. Other demo illustrations with unresolved provenance or licensing are not automatically covered by this artwork authorization; see the same file for scope and outstanding checks.

The software license does not grant general trademark rights to the Sproutsite name, domain, or logos; see Section 6 of the license. No visible Sproutsite attribution in a generated website's footer is required by Apache 2.0.
