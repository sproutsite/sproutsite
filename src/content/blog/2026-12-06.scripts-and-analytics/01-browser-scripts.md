---
tone: default
---

## Load a TypeScript script on every page

Create `src/site-scripts/example.ts` in your website project. Start with one line whose effect you can see in the browser.

```ts
document.documentElement.dataset.siteScript = 'loaded';
```

Run `npm run build`, then `npm run preview`. Open the browser inspector and look for the `data-site-script="loaded"` attribute on the `<html>` element. The build bundles TypeScript files directly inside `src/site-scripts/` into a shared browser module and includes it on every page Astro renders, including language variants and error pages. `npm run dev` skips this global module. Keep helper files in a subdirectory and import them where needed.

[Global browser scripts guide](/documentation/getting-started/your-website/settings/#02-browser-scripts-add-site-wide-browser-scripts)
