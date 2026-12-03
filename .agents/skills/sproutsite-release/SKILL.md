---
name: sproutsite-release
description: Decide whether the Sproutsite library needs a release and which version step applies, then prepare it after the user confirms. Use when the user types only `rau`, invokes `sproutsite-release`, or asks which version the current changes need.
---

# Sproutsite release (automatic version step)

This skill analyzes the changes since the last release, recommends **no release**, **patch**, **minor** or **major** with reasons, and prepares the release only after the user confirms. It never publishes, tags, pushes or creates a GitHub release unless the user explicitly asks for that action.

Read the **Versioning** section in `AGENTS.md` first. It is the source of truth; this skill applies it step by step.

## 1. Establish the starting point

1. Read the version from `VERSION` and `package.json`. Stop and report if they differ.
2. Find the release point: the tag equal to that version (`git tag --list <version>`). If no such tag exists, use the commit that last changed `"version"` in `package.json` (`git log -1 -S'"version": "<version>"' -- package.json`) and say so.
3. Run `git status --short`. If there are uncommitted changes, list them and ask whether they belong to this release. Do not prepare a release on top of unclear uncommitted work.

## 2. Collect the changes

- `git log --oneline <release-point>..HEAD`
- `git diff --name-status <release-point>..HEAD`

Split the changed paths into two groups:

- **Package scope:** every path matched by an entry in `files` of `package.json` (read it, do not assume), plus `package.json` itself when `dependencies`, `peerDependencies`, `engines`, `exports` or `imports` changed. `README.md` is in the package but never justifies a release on its own.
- **Outside the package:** website content in `src/content/`, demo pages, `docs/`, tests, scripts, CI, Storybook, starters, skills and `AGENTS.md`. These never reach website projects through npm.

If the package scope is empty (or only `README.md` changed), recommend **no release**, explain why, and stop.

## 3. Classify every package-scope change

Read the actual diff of each changed package file, not only commit messages. Assign each change exactly one class.

**Breaking** – a website project may need to act. Check for:

- Content contract: a field in `site.yaml`, `page.yaml`, `hero.md` or section frontmatter is renamed or removed; a field becomes required; allowed values, patterns or limits become stricter; a new validation error can reject content that passed before. Look in `src/lib/sproutsite/validation.ts`, `site-config.ts`, `types.ts` and `src/package/content.ts`.
- Public API: an export, `exports` entry, component name, component prop or prop value is removed or renamed, or a prop becomes required. Look in `src/package/index.ts`, `components.ts`, `config.ts`, `themes.ts`, `theme-types.ts` and component `Props`.
- Theme contract: a theme slot, the theme descriptor shape, `createSproutsiteConfig()` options, or an `ss-` CSS class that websites may target in their own CSS is renamed or removed.
- Requirements: a `peerDependencies` range (Astro, MDX) or `engines.node` rises.
- Behavior that published websites rely on: URL generation, redirects, sitemap or link handling changes existing output paths.

**Feature** – new and optional; existing websites keep working unchanged: new component, prop, export, configuration field or option with a default that preserves current output.

**Fix** – corrects wrong behavior without a new option: bug fixes, security fixes, accessibility fixes, compatible dependency updates, internal refactoring with identical output, theme styling refinements that keep class names.

**Not user-relevant** – package files changed without any effect for website projects, for example comments or type-only internal changes.

When a change could be breaking and you cannot rule it out from the diff, classify it as **breaking** and state what would have to be true for it to be only a feature or fix.

## 4. Determine the step

The highest class wins:

| Highest class            | Version below 1.0.0 | Version 1.0.0 or later |
| ------------------------ | ------------------- | ---------------------- |
| none / not user-relevant | no release          | no release             |
| fix                      | patch               | patch                  |
| feature                  | patch               | minor                  |
| breaking                 | minor               | major                  |

Recommend **1.0.0** only when the user says the public API is stable; never infer it from the size of a change.

Patch: `<major>.<minor>.<patch + 1>`. Minor: `<major>.<minor + 1>.0`. Major: `<major + 1>.0.0`.

## 5. Present the recommendation and wait

Reply with:

1. A table of the package-scope changes: change, class, one-line reason (with the file).
2. Changes outside the package, summarized in one line, marked as not affecting the version.
3. The recommended step and new version number.
4. Your confidence (high / medium) and, for medium, the single question that would settle it.
5. For a breaking change: the action website projects must take.

Then ask for confirmation. Do not edit files until the user confirms or names a different step.

## 6. Prepare the release after confirmation

1. `CHANGELOG.md` (Keep a Changelog): keep `## [Unreleased]` and add `## [<new version>] - <today, YYYY-MM-DD>` below it. Move any entries from Unreleased into the new section. Use the categories `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`. Describe effects for website projects, not internal steps. For breaking changes, add an explicit sentence on what website projects must change. Follow the wording style of existing entries.
2. Set the new version in `VERSION`, in `"version"` of `package.json`, and in both root `"version"` fields of `package-lock.json` (top level and `packages[""]`). Change nothing else in the lockfile.
3. Run `npm run format:check`, `npm run check` and `npm test`. Run `npm run test:package` when exports, dependencies or package files changed significantly. Report results faithfully; never claim unrun checks passed.

## 7. Finish

Respond concisely with:

- the files updated and the checks run with their results;
- for a minor release below 1.0.0 or a major release from 1.0.0: a reminder that the `create-sproutsite` starters must raise their `sproutsite` dependency range (currently a tilde range such as `~0.5.37`); do not edit that repository unasked;
- a suggested commit message `Release <new version>`;
- the GitHub release title on its own line: `<new version> - <single-line summary of the changes>`.

Do not publish, tag, push or create a GitHub release unless the user explicitly asks.
