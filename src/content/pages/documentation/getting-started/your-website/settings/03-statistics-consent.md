---
tone: default
---

## Ask for consent before loading analytics

To offer optional visitor statistics behind a consent banner (often called a cookie banner), register each service in `createSproutsiteConfig()` in your website’s `astro.config.ts`. This example is for a bilingual website. Use one path for a monolingual website or provide the English and German paths separately. Write each path without the deployment base or language prefix.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Omit `statisticsConsent` to disable the feature. With it, `npm run dev` and `npm run build` add the banner and a **Privacy settings** button in the footer to every page. Visitors can allow analytics, decline, or change their choice later. The browser remembers either choice in local storage for 180 days. The build stops with an error when a value does not match this table.

| Option           | Accepted values                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `revision`       | Required. A positive whole number, for example `1`.                                                                                     |
| `privacyPolicy`  | Required. A path that starts and ends with `/` and contains lowercase letters, digits and hyphens, or `{ en, de }`.                     |
| `services`       | Required. At least one service entry.                                                                                                   |
| `id`             | Required for each service. Lowercase letters and digits, separated by single hyphens, for example `matomo`. Unique within the list.     |
| `name`           | Required for each service. The name shown in the banner.                                                                                |
| `entry`          | For a local adapter. Path of a `.ts` file inside `src/site-scripts/consent/`, starting with `./`. Register each file once.              |
| `provider`       | For Google Analytics 4: `google-analytics`. At most one such service per website.                                                       |
| `measurementId`  | For Google Analytics 4: the measurement ID, starting with `G-`.                                                                         |
| `description`    | Optional. Banner text describing what the services measure, as a string or `{ en, de }`. Without it, the banner shows its default text. |
| `enabledInBuild` | Optional. `false` turns off the banner and all services in dev and build while keeping the configuration.                               |

Visitors are asked again when you increase `revision`, add or remove a service, change a service's `id` or `name`, or change the GA4 measurement ID. Editing an adapter's code keeps the saved choice. Increase `revision` when a change to the collection or its purpose requires fresh consent.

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

Save the following example as `src/site-scripts/consent/matomo.ts` and register it using the Matomo entry above. From your own Matomo snippet, copy the base URL in `var u` to `matomoUrl` (with `https://` and a trailing slash), the value in `setSiteId` to `siteId`, and the list in `setExcludedQueryParams` to `excludedQueryParams`. The example uses the placeholder address `https://matomo.example.com/`, site ID `1`, and seven common campaign parameters.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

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

### Verify the built website

The `npm run dev` command uses the same consent flow as the production build. After you allow analytics, the browser loads the configured services locally as well. The browser remembers your choice between reloads. Select **Privacy settings** in the footer to reopen the banner.

Run `npm run build` and `npm run preview`. In a clean browser profile, check that the service makes no requests and creates no tracking cookies before a choice or after declining. Allow analytics and check that the service starts. Use Privacy settings to withdraw, then verify that requests stop and tracking cookies are removed. Reload after both choices to check that the browser remembers them. For internal search measurements, see the [website search guide](/documentation/getting-started/your-website/search/).
