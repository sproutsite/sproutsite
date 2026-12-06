---
tone: muted
---

## What to check when you upgrade

1. **Review existing scripts.** As of 0.6.0, TypeScript files directly inside `src/site-scripts/` run in the browser on every page of the built site. Move any server scripts or helpers there into a subdirectory or out of the directory as needed.
2. **Remove old tracking code.** When switching to an adapter, replace the previous snippet in the layout, tag manager, or directly in `src/site-scripts/`. Review other embeds and server-set cookies separately, and describe the services you configure in your privacy policy.
3. **Test each choice in the built site.** Open the preview in a fresh browser profile and inspect network requests and cookies. Check that the tracker sends no requests before a choice or after you decline. Allow analytics and check that measurement starts. Withdraw consent through the footer, then check that the tracker stops sending data and removes its tracking cookies. Reload the page after each choice to check that it is saved.

## Also new in 0.6.0

Use `i18n.directoryUrls` to translate URL segments for groups of pages without a parent page. The language switcher and sitemap use the resulting routes. A hero with `type: fullscreen` now fills the available viewport below the header. To keep an existing hero compact, switch it to `type: small`.

[Full list of changes in Sproutsite 0.6.0](https://github.com/sproutsite/sproutsite/blob/0.6.0/CHANGELOG.md)
