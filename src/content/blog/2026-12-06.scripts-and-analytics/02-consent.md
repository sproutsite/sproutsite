---
tone: muted
---

## Enable the analytics consent banner

Register your analytics services under `statisticsConsent` in the existing `createSproutsiteConfig()` call in `astro.config.ts`. The setting is optional. Once configured, the banner is available in development and in the built site. On their first visit, people can allow or decline analytics. They can reopen the banner later through **Privacy settings** in the footer.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    description: {
        en: 'Matomo measures page views to help us improve the website.',
        de: 'Matomo erfasst Seitenaufrufe, damit wir die Website verbessern können.',
    },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

The banner lists the configured service names. The choice applies to those services together and stays in the browser's local storage for 180 days. For a single-language site, you can provide the text and link as single values. Set `enabledInBuild: false` to turn off the banner and its services in both development and build. If the scope of analytics changes and visitors need to be asked again, increase `revision`.
