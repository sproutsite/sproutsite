---
tone: default
---

## Ask for consent before loading analytics

To offer optional visitor statistics behind a consent banner (often called a cookie banner), add `statisticsConsent` to `createSproutsiteConfig()` in your website’s `astro.config.ts`. This example connects Matomo on a bilingual website. Use one path for a monolingual website or provide the English and German paths separately. Write each path without the deployment base or language prefix.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        {
            id: 'matomo',
            name: 'Matomo',
            provider: 'matomo',
            url: 'https://matomo.example.com/',
            siteId: '1',
        },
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
| `provider`       | `matomo` or `google-analytics` for a built-in service. At most one service per provider.                                                |
| `description`    | Optional. Banner text describing what the services measure, as a string or `{ en, de }`. Without it, the banner shows its default text. |
| `enabledInBuild` | Optional. `false` turns off the banner and all services in dev and build while keeping the configuration.                               |

Each provider has its own fields, described in the next sections. For Matomo Tag Manager, additional Matomo commands or another analytics service, connect [your own script](/documentation/getting-started/your-website/cookie-banner/custom-script/) instead.

Visitors are asked again when you increase `revision`, add or remove a service, change a service's `id` or `name`, or change the GA4 measurement ID. Other changes, such as the Matomo address or settings, keep the saved choice. Increase `revision` when a change to the collection or its purpose requires fresh consent.
