---
tone: muted
---

## Add site-wide browser scripts

Use a site-wide script for browser behavior shared by all your pages. For optional analytics such as Matomo, follow the [cookie banner guide](/documentation/getting-started/your-website/cookie-banner/). To try a site-wide script, create `src/site-scripts/` in your website project and save this example as `src/site-scripts/example.ts`.

```ts
document.documentElement.dataset.siteScript = 'loaded';
```

Run `npm run build`, then `npm run preview`. Open any page and inspect its `<html>` element in your browser’s developer tools. It should have the attribute `data-site-script="loaded"`. Delete the example file and rebuild when you’re done. `npm run dev` skips site-wide scripts.

The build imports the `.ts` files directly inside the directory in filename order and includes a shared browser module in the `<head>` of each HTML page rendered by Astro, including localized pages, landing pages, and error pages. Files served directly from `public/` are copied as-is. Put helpers in a subdirectory and import them from an entry file. Type declarations (`.d.ts`) are skipped. A missing directory or a directory without entry files adds no module.

In an existing starter website, update `sproutsite` to a version that supports site-wide scripts, then add the directory. Your existing Astro configuration already picks it up. You can commit the directory in your website repository so it’s available for CI builds. The Sproutsite demo repository ignores the directory and uses the scripts available in its local build environment.
