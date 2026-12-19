---
tone: default
---

## Connect your own adapter

Most websites only need the [built-in Matomo or Google Analytics 4 entry](/documentation/getting-started/your-website/cookie-banner/). Write your own adapter when you use Matomo Tag Manager, need Matomo commands the built-in entry does not offer, or connect another analytics service.

Place the TypeScript adapter under `src/site-scripts/consent/` and register it with `entry` instead of `provider` in `statisticsConsent.services`:

```ts
{ id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
```

`entry` is the path of a `.ts` file inside `src/site-scripts/consent/`, starting with `./`. Register each file once. The build automatically includes only `.ts` files directly inside `src/site-scripts/` as site-wide scripts. The consent manager loads the registered files in the `consent/` subdirectory. Handle other tags, embeds, and server-set cookies separately if they require permission.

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
