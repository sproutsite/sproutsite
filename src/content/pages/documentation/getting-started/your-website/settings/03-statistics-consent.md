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

Place its TypeScript adapter under `src/site-scripts/consent/`. If you already start Matomo from a top-level `src/site-scripts/matomo.ts`, move that startup code into the adapter. Top-level site scripts run automatically. Keep other tags, embeds, and server-set cookies in your own consent configuration if they require permission.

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

For Matomo, initialize the tracker only after opt-in and use its tracking-consent API to handle withdrawal. For Google Analytics, a Basic Consent Mode implementation can keep Google tags blocked until opt-in. The provider-specific setup stays in your website project. [Matomo consent API](https://developer.matomo.org/guides/tracking-consent) · [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en)

### Enable or disable statistics in the Sproutsite demo

In the Sproutsite repository, use the local `.env` file to disable the banner and Matomo in the next build.

```dotenv
SPROUTSITE_STATISTICS_ENABLED=false
```

`true` enables visitor statistics and requires the local adapter `src/site-scripts/consent/matomo.ts`. Leave the setting unset to let the demo detect the adapter automatically. A build environment variable with the same name takes precedence over `.env`, including in CI. Run `npm run build` again to apply a change. For standalone websites, use `statisticsConsent` in `astro.config.ts` as shown above.

### Verify the built website

Run `npm run build` and `npm run preview`. In a clean browser profile, check that the service makes no requests and creates no tracking cookies before a choice or after declining. Allow analytics and check that the service starts. Use Privacy settings to withdraw, then verify that requests stop and tracking cookies are removed. Reload after both choices to check that the browser remembers them. For internal search measurements, see the [website search guide](/documentation/getting-started/your-website/search/).
