---
tone: muted
---

## Use the search event in your own scripts

The search component in the Sproutsite demo dispatches `sproutsite:search` on `window`. Its `CustomEvent.detail` contains `query` (the trimmed search term) and `resultCount` (the total number of Pagefind results, including `0`). After a query returns a result count, the event fires on Enter, when someone opens a result, or after about one second without typing. The component skips empty queries, failed or superseded searches, and repeat actions on the same input.

Existing starter websites may have an earlier copy of `src/components/SiteSearch/search.ts`. If your file does not dispatch the event yet, merge the event implementation from the [Sproutsite search component](https://github.com/sproutsite/sproutsite/blob/main/starters/minimal/common/src/components/SiteSearch/search.ts) into your local copy.

Matomo accepts the term and total as a site search. Register this listener in `start(signal)` in your Matomo adapter, after the tracker has started. Sproutsite aborts `signal` on withdrawal and the browser removes the listener. See [Website settings](/documentation/getting-started/your-website/settings/) for the consent and adapter setup.

```ts
window.addEventListener(
    'sproutsite:search',
    (event) => {
        if (!(event instanceof CustomEvent)) return;
        const { query, resultCount } = event.detail;
        window._paq?.push(['trackSiteSearch', query, false, resultCount]);
    },
    { signal },
);
```

To test, build and preview the website, allow analytics, then search for a known term and for one that returns no matches. In the network panel, inspect the `matomo.php` request for `search`, `search_count`, and the intended site ID. Matomo displays these searches in **Behavior → Site Search**. After withdrawing consent, the website search still works and runs locally in the browser. [Matomo site search reports](https://matomo.org/faq/reports/analyse-site-search-reports/)
