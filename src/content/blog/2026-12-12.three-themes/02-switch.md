---
tone: muted
---

## Try your own content

As of 0.7.4, you can select a theme in `src/content/site.yaml`. Set `theme: minimal` at the top level, start the preview with `npm run dev`, and compare the homepage with a longer page on your phone. Repeat with `theme: immersive` and `theme: default`. Your Markdown files and URLs stay the same.

Your own `colors` settings take precedence over the theme palette. If an older project selects a theme directly in `src/themes/website/theme.ts`, switch to [`siteTheme`](/documentation/getting-started/your-website/custom-theme/) first.
