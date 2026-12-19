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
