---
tone: muted
---

## Convert the Matomo HTML snippet

Matomo shows your tracking code under **Administration → Websites → Tracking Code**. A standard snippet looks like this:

```html
<!-- Matomo -->
<script>
    var _paq = (window._paq = window._paq || []);
    _paq.push(['trackPageView']);
    _paq.push(['enableLinkTracking']);
    (function () {
        var u = 'https://matomo.example.com/';
        _paq.push(['setTrackerUrl', u + 'matomo.php']);
        _paq.push(['setSiteId', '1']);
        var d = document,
            g = d.createElement('script'),
            s = d.getElementsByTagName('script')[0];
        g.async = true;
        g.src = u + 'matomo.js';
        s.parentNode.insertBefore(g, s);
    })();
</script>
<!-- End Matomo Code -->
```

The snippet starts measuring as soon as the page loads. To wait for consent, save the following adapter as `src/site-scripts/consent/matomo.ts` and register it in `site.yaml` as shown above. Then transfer the values from your snippet:

- **Address:** Copy the value of `var u` to `matomoUrl`, with `https://` and a trailing slash.
- **Site ID:** Copy the value from `setSiteId` to `siteId`.
- **Further settings:** Copy every other `_paq.push([…])` line, for example `setDomains`, `setCookieDomain` or `setExcludedQueryParams`, as an array into `queue.push(…)` in `loadMatomo()`. Keep `requireConsent` first. The example excludes seven common campaign parameters; delete that line if you don’t need it.
- **Leave out** `trackPageView` and `enableLinkTracking`. The adapter sends them in `start` only after consent. It also replaces the part that loads `matomo.js` (from `var d = document`).
- **Different script address:** If `g.src` in your snippet does not start with the value of `var u`, as with some Matomo Cloud setups that load from `cdn.matomo.cloud`, use that address for `script.src`.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

declare global {
    interface Window {
        _paq?: Array<[method: string, ...args: unknown[]]>;
    }
}

// Values from your Matomo snippet.
const matomoUrl = 'https://matomo.example.com/';
const siteId = '1';
const excludedQueryParams = [
    'fbclid',
    'gclid',
    'dclid',
    'msclkid',
    'ttclid',
    'mc_cid',
    'mc_eid',
];

let loading: Promise<void> | undefined;
let loaded = false;
let pageTracked = false;

function loadMatomo() {
    loading ??= new Promise<void>((resolve, reject) => {
        const queue = (window._paq ??= []);
        queue.push(
            ['requireConsent'],
            ['setTrackerUrl', `${matomoUrl}matomo.php`],
            ['setSiteId', siteId],
            ['setExcludedQueryParams', excludedQueryParams],
            // Add further commands from your snippet here.
        );
        const script = document.createElement('script');
        script.async = true;
        script.src = `${matomoUrl}matomo.js`;
        script.addEventListener(
            'load',
            () => {
                loaded = true;
                resolve();
            },
            { once: true },
        );
        script.addEventListener(
            'error',
            () => {
                script.remove();
                loading = undefined;
                reject(new Error('Could not load matomo.js.'));
            },
            { once: true },
        );
        document.head.append(script);
    });
    return loading;
}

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

export default {
    async start(signal) {
        await loadMatomo();
        if (signal.aborted) return;
        window._paq?.push(['setConsentGiven']);
        if (!pageTracked) {
            pageTracked = true;
            window._paq?.push(['trackPageView']);
            window._paq?.push(['enableLinkTracking']);
        }
        window.addEventListener('sproutsite:search', trackSearch, { signal });
    },
    stop() {
        if (!loaded) return;
        window._paq?.push(['forgetConsentGiven']);
        window._paq?.push(['requireConsent']);
        window._paq?.push(['deleteCookies']);
        // Sproutsite already stores the visitor's choice.
        document.cookie =
            'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
    },
} satisfies StatisticsConsentAdapter;
```

In the adapter, `start(signal)` loads the tracker after opt-in. The `requireConsent` command blocks tracking while the tracker loads. After `setConsentGiven`, `trackPageView` records the page view and `enableLinkTracking` enables tracking for downloads and outbound links. `trackSearch` records searches from the [website search](/documentation/getting-started/your-website/search/) as Matomo site searches; without a search component, the listener stays unused. The `stop()` method withdraws consent and deletes the tracking cookies. Sproutsite stores the visitor’s choice. [Matomo tracking consent API](https://developer.matomo.org/guides/tracking-consent)

Remove the Matomo snippet from your layout or tag manager so Matomo isn’t loaded twice. If you already use `src/site-scripts/matomo.ts`, replace that file with the adapter or the built-in entry. This adapter covers the Matomo tracking code; a Matomo Tag Manager container (`_mtm`) needs its own adapter.
