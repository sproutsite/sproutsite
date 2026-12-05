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

### Adapt the Matomo HTML snippet

Matomo’s HTML snippet loads `matomo.js` and records a page view when the browser executes the `<script>` block. Use the snippet as a reference for the settings in `src/site-scripts/consent/matomo.ts`.

| In the Matomo snippet                    | In the Sproutsite adapter                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `u`, `setTrackerUrl`, and `setSiteId`    | Copy the Matomo base URL using `https://` and the site ID. The base URL serves `matomo.js` and determines the `matomo.php` endpoint. |
| `setExcludedQueryParams`                 | Copy the list of excluded URL parameters into the tracker configuration.                                                             |
| `trackPageView` and `enableLinkTracking` | Call these in `start(signal)` after loading the tracker and calling `setConsentGiven`. Check `signal.aborted` first.                 |
| Inserting `matomo.js`                    | Create the external `<script>` element in `start(signal)` or in a function called from it. Queue `requireConsent` in Matomo first.   |

On withdrawal, `stop()` uses Matomo’s consent API to stop tracking and remove its tracking cookies. The `sproutsite:search` listener is a separate addition for [measuring searches on your website](/documentation/getting-started/your-website/search/). [Matomo consent API](https://developer.matomo.org/guides/tracking-consent)

If you already use `src/site-scripts/matomo.ts`, replace the automatically started file with the adapter in the `consent/` subdirectory and register the new path as shown above. Remove any copies of the original snippet from your layout or tag manager so that Matomo starts through the adapter alone.

### Connect Google Analytics 4

Create `src/site-scripts/consent/google-analytics.ts` in your website project and register it in `statisticsConsent.services` in `astro.config.ts`.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    entry: './src/site-scripts/consent/google-analytics.ts',
}
```

1. In `start(signal)`, initialize the Google tag with your GA4 measurement ID (`G-…`). Use Basic Consent Mode. Load `gtag.js` only after opt-in, set the default consent states to `denied`, then update `analytics_storage` to `granted` before configuring the measurement ID. Keep the advertising consent settings denied for this statistics-only setup. If you wait for the script to load, check `signal.aborted` before starting measurement. [Google Consent Mode setup](https://developers.google.com/tag-platform/security/guides/consent) · [Basic Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en)
2. In `stop()`, set the `ga-disable-` property for your measurement ID on `window` to `true`, update `analytics_storage` to `denied`, and expire the GA4 cookies for your setup. For the standard names, these are `_ga` and `_ga_<container-id>`. Use the same cookie domain and path as the original cookies. Clear the disable flag if the visitor opts in again. [Turn off Google Analytics](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics) · [GA4 cookies](https://support.google.com/analytics/answer/11397207?hl=en)
3. If your server uses a Content Security Policy, allow the Google endpoints required by your actual setup. In the network panel, check for `gtag.js` and measurement requests after opt-in and confirm that they stay absent before consent and after declining in a fresh browser profile. After withdrawal, verify that measurement stops and the GA4 cookies are removed. [Google’s CSP guide](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)

### Enable or disable statistics in the Sproutsite demo

In the Sproutsite repository, use the local `.env` file to disable the banner and Matomo in the next build.

```dotenv
SPROUTSITE_STATISTICS_ENABLED=false
```

`true` enables visitor statistics and requires the local adapter `src/site-scripts/consent/matomo.ts`. Leave the setting unset to let the demo detect the adapter automatically. A build environment variable with the same name takes precedence over `.env`, including in CI. Run `npm run build` again to apply a change. For standalone websites, use `statisticsConsent` in `astro.config.ts` as shown above.

### Verify the built website

For layout reviews, set `previewInDev: true` in `statisticsConsent`. You can also set `enabledInBuild: false` to disable statistics in the finished build. With `npm run dev`, the banner appears on every reload. You can try both buttons. The browser skips saving the choice and loading analytics adapters in this preview.

In the Sproutsite demo, set `SPROUTSITE_STATISTICS_PREVIEW_IN_DEV=true` or `false` in `.env` and restart the dev server. When unset, the preview follows `SPROUTSITE_STATISTICS_ENABLED` or the automatic detection of the local adapter.

Run `npm run build` and `npm run preview`. In a clean browser profile, check that the service makes no requests and creates no tracking cookies before a choice or after declining. Allow analytics and check that the service starts. Use Privacy settings to withdraw, then verify that requests stop and tracking cookies are removed. Reload after both choices to check that the browser remembers them. For internal search measurements, see the [website search guide](/documentation/getting-started/your-website/search/).
