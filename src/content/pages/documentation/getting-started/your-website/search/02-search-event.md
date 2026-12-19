---
tone: muted
---

## Use the search event in your own scripts

The search component in the Sproutsite demo dispatches `sproutsite:search` on `window`. Its `CustomEvent.detail` contains `query` (the trimmed search term) and `resultCount` (the total number of Pagefind results, including `0`). After a query returns a result count, the event fires on Enter, when someone opens a result, or after about one second without typing. The component skips empty queries, failed or superseded searches, and repeat actions on the same input.

Existing starter websites may have an earlier copy of `src/components/SiteSearch/search.ts`. If your file does not dispatch the event yet, merge the event implementation from the [Sproutsite search component](https://github.com/sproutsite/sproutsite/blob/main/starters/website/common/src/components/SiteSearch/search.ts) into your local copy.

Matomo accepts the term and total as a site search. The [built-in Matomo entry](/documentation/getting-started/your-website/cookie-banner/#matomo-enable-matomo) and the [example adapter](/documentation/getting-started/your-website/cookie-banner/custom-script/#matomo-snippet-convert-the-matomo-html-snippet) already record it. For an adapter of your own, check the event detail before passing it on, and register the listener in `start(signal)` after the tracker has started. Sproutsite aborts `signal` on withdrawal and the browser removes the listener. The adapter declares `window._paq` globally; without that declaration, TypeScript reports `window._paq` as unknown.

```ts
function trackSearch(event: Event) {
    if (!(event instanceof CustomEvent)) return;
    const detail: unknown = event.detail;
    if (
        typeof detail !== 'object' ||
        detail === null ||
        !('query' in detail) ||
        typeof detail.query !== 'string' ||
        !('resultCount' in detail) ||
        typeof detail.resultCount !== 'number'
    )
        return;

    window._paq?.push([
        'trackSiteSearch',
        detail.query,
        false,
        detail.resultCount,
    ]);
}

// In start(signal), after the tracker has started:
window.addEventListener('sproutsite:search', trackSearch, { signal });
```

To test, build and preview the website, allow analytics, then search for a known term and for one that returns no matches. In the network panel, inspect the `matomo.php` request for `search`, `search_count`, and the intended site ID. Matomo displays these searches in **Behavior → Site Search**. After withdrawing consent, the website search still works and runs locally in the browser. [Matomo site search reports](https://matomo.org/faq/reports/analyse-site-search-reports/)
