---
tone: default
---

## Ask for consent before loading analytics

To offer optional visitor statistics, register each service in `createSproutsiteConfig()` in your website’s `astro.config.ts`. This example is for a bilingual website. Use one path for a monolingual website or provide the English and German paths separately. Write each path without the deployment base or language prefix.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Omit `statisticsConsent` to disable the feature. During `npm run build`, Sproutsite adds a banner and a persistent Privacy settings button to the rendered pages. Use `description` to describe what the configured services measure, as a string or as `{ en, de }` for a bilingual site. Visitors can allow analytics, decline, or change their choice later. The browser remembers either choice in local storage for 180 days. Changing the service list invalidates the saved choice. Increase `revision` when a change to the collection or its purpose requires fresh consent.

### Connect a service

Place its TypeScript adapter under `src/site-scripts/consent/` and register it in `statisticsConsent.services`. The build automatically includes only `.ts` files directly inside `src/site-scripts/` as site-wide scripts. The consent manager loads the registered files in the `consent/` subdirectory. Handle other tags, embeds, and server-set cookies separately if they require permission.

An adapter exports a default object with `start(signal)` and `stop()`. Put initialization and event listeners in `start`. Check the abort signal after asynchronous loading and pass it to browser event listeners. In `stop`, use the provider’s API to stop further tracking and remove its tracking cookies. Sproutsite loads the adapter only after consent and aborts its signal on withdrawal. Keep your privacy policy in sync with the services and the data each collects.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

export default {
    start(signal) {
        // Load your provider here. Use { signal } for your event listeners.
    },
    stop() {
        // Stop measurement and clear your provider's tracking cookies.
    },
} satisfies StatisticsConsentAdapter;
```

For other analytics providers, use the same adapter contract and follow the provider’s instructions for starting and stopping tracking and clearing cookies. Your website project owns each adapter.

### Convert the Matomo HTML snippet

Save the following example as `src/site-scripts/consent/matomo.ts` and register it using the Matomo entry above. From your own Matomo snippet, copy the base URL in `var u` to `matomoUrl` (with `https://` and a trailing slash), the value in `setSiteId` to `siteId`, and the list in `setExcludedQueryParams` to `excludedQueryParams`. The example uses `https://matomo.ixno.de/`, site ID `2`, and seven URL parameters.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

const matomoUrl = 'https://matomo.ixno.de/';
const siteId = '2';
const excludedQueryParams = [
    'fbclid',
    'gclid',
    'dclid',
    'msclkid',
    'ttclid',
    'mc_cid',
    'mc_eid',
];
const tracker: Window & { _paq?: Array<[string, ...unknown[]]> } = window;
let loading: Promise<void> | undefined;
let pageTracked = false;

function loadMatomo() {
    loading ??= new Promise<void>((resolve, reject) => {
        const queue = (tracker._paq ??= []);
        queue.push(
            ['requireConsent'],
            ['setTrackerUrl', `${matomoUrl}matomo.php`],
            ['setSiteId', siteId],
            ['setExcludedQueryParams', excludedQueryParams],
        );

        const script = document.createElement('script');
        script.async = true;
        script.src = `${matomoUrl}matomo.js`;
        script.addEventListener('load', () => resolve(), { once: true });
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

export default {
    async start(signal) {
        await loadMatomo();
        if (signal.aborted) return;

        tracker._paq?.push(['setConsentGiven']);
        if (!pageTracked) {
            tracker._paq?.push(['trackPageView'], ['enableLinkTracking']);
            pageTracked = true;
        }
    },
    stop() {
        if (!pageTracked) return;
        tracker._paq?.push(
            ['forgetConsentGiven'],
            ['requireConsent'],
            ['deleteCookies'],
        );
        document.cookie =
            'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
    },
} satisfies StatisticsConsentAdapter;
```

The HTML snippet queues tracking commands as the page loads. In the adapter, `start(signal)` loads the tracker after opt-in. The `requireConsent` command blocks tracking while the tracker loads. After `setConsentGiven`, `trackPageView` records the page view and `enableLinkTracking` enables tracking for downloads and outbound links. The `stop()` method withdraws consent and deletes the tracking cookies. Sproutsite stores the visitor's choice. [Matomo tracking consent API](https://developer.matomo.org/guides/tracking-consent)

Remove any existing Matomo snippet from the layout or tag manager. If you already use `src/site-scripts/matomo.ts`, replace that file with the adapter. The `sproutsite:search` listener is a separate addition for [website search](/documentation/getting-started/your-website/search/).

### Enable Google Analytics 4

Add this entry to `statisticsConsent.services` and replace the placeholder with your GA4 web stream measurement ID. Use the entry on its own for Google Analytics 4, or add it alongside the Matomo entry. The banner lists all configured services and applies the visitor's decision to them together.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    provider: 'google-analytics',
    measurementId: 'G-XXXXXXXXXX',
}
```

Sproutsite supports one built-in GA4 entry per website. The adapter loads the Google tag in Basic Consent Mode after opt-in. It grants analytics storage and keeps advertising consent denied. When visitors withdraw consent, it disables tracking and removes the GA4 cookies it set. Changing the measurement ID prompts visitors again. Remove separate GA4 tags for this measurement ID from your layout or tag manager. [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en) · [Disable Google Analytics](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics)

Describe Google Analytics in your website's privacy policy. If your server sets a Content Security Policy (CSP), allow the Google domains your setup needs. [Google's CSP guide](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)

### Choose services for the Sproutsite demo

Set the following options in this repository's local `.env`. For a standalone website, select the services through `statisticsConsent.services` in `astro.config.ts`.

| Setup                         | Build settings                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Matomo only                   | Save the Matomo adapter as `src/site-scripts/consent/matomo.ts`, set `SPROUTSITE_MATOMO_ENABLED=true`, and leave `SPROUTSITE_GA4_MEASUREMENT_ID` empty. |
| Google Analytics 4 only       | Set `SPROUTSITE_GA4_MEASUREMENT_ID` to your measurement ID and set `SPROUTSITE_MATOMO_ENABLED=false`.                                                   |
| Matomo and Google Analytics 4 | Save the Matomo adapter, set `SPROUTSITE_MATOMO_ENABLED=true`, and enter the GA4 measurement ID.                                                        |
| Analytics off                 | Set `SPROUTSITE_STATISTICS_ENABLED=false`.                                                                                                              |

Set `SPROUTSITE_STATISTICS_ENABLED=true` to explicitly enable analytics for the build. If unset, the demo enables analytics when it finds an enabled local Matomo adapter or a GA4 measurement ID. By default, the demo detects Matomo when the local file exists. A build environment variable, such as one set in CI, takes precedence over `.env`. Run `npm run build` after changing the settings.

The demo's privacy policy describes Matomo. If you enable GA4 on a published copy, add details about your GA4 setup to that policy.

### Verify the built website

For layout reviews, set `previewInDev: true` in `statisticsConsent`. You can also set `enabledInBuild: false` to disable statistics in the finished build. With `npm run dev`, the banner appears on every reload. You can try both buttons. The browser skips saving the choice and loading analytics adapters in this preview.

In the Sproutsite demo, set `SPROUTSITE_STATISTICS_PREVIEW_IN_DEV=true` or `false` in `.env` and restart the dev server. When unset, the preview follows the build setting.

Run `npm run build` and `npm run preview`. In a clean browser profile, check that the service makes no requests and creates no tracking cookies before a choice or after declining. Allow analytics and check that the service starts. Use Privacy settings to withdraw, then verify that requests stop and tracking cookies are removed. Reload after both choices to check that the browser remembers them. For internal search measurements, see the [website search guide](/documentation/getting-started/your-website/search/).
