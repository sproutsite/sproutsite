---
tone: default
---

## Connect Matomo or Google Analytics 4

For Matomo, create an adapter at `src/site-scripts/consent/matomo.ts`. The registered adapter exports a default object with `start(signal)` and `stop()`. In `start`, load the tracker after consent and set up what you want to measure. In `stop`, end tracking and remove the service's tracking cookies. The guide shows how to turn the Matomo snippet into this adapter. It also includes an example of tracking internal searches, such as finding queries that return no results.

For Google Analytics 4, you can use the built-in adapter. Add the following entry to `statisticsConsent.services` and replace the example ID with the measurement ID for your GA4 web data stream.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    provider: 'google-analytics',
    measurementId: 'G-XXXXXXXXXX',
}
```

[Matomo adapter and GA4 configuration](/documentation/getting-started/your-website/settings/#03-statistics-consent-ask-for-consent-before-loading-analytics)
