---
tone: default
---

## Ask for consent before loading analytics

To offer optional visitor statistics behind a consent banner (often called a cookie banner), add a `statistics` block to `src/content/site.yaml`. This example connects Matomo:

```yaml
statistics:
    privacyPolicy: /privacy-policy/
    services:
        - id: matomo
          name: Matomo
          provider: matomo
          url: https://matomo.example.com/
          siteId: '1'
```

With this block, `npm run dev` and `npm run build` add the banner and a **Privacy settings** button in the footer to every page. Visitors can allow analytics, decline, or change their choice later. The browser remembers either choice in local storage for 180 days. Without the block, your website loads no analytics. The build stops with an error when a value does not match this table.

| Field           | Accepted values                                                                                                                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `privacyPolicy` | Required. Path of your privacy policy without the language prefix, starting and ending with `/`.                                                                                                      |
| `services`      | Required. At least one service.                                                                                                                                                                       |
| `id`            | Required for each service. Lowercase letters and digits, separated by single hyphens, for example `matomo`. Unique within the list.                                                                   |
| `name`          | Required for each service. The name shown in the banner.                                                                                                                                              |
| `provider`      | `matomo` or `google-analytics` for a built-in service, at most one of each. Without it, Sproutsite loads [your own script](/documentation/getting-started/your-website/cookie-banner/custom-script/). |
| `description`   | Optional. Banner text describing what the services measure. Without it, the banner shows its default text.                                                                                            |
| `revision`      | Optional. A positive whole number, `1` by default. Increase it when a change to the collection or its purpose requires fresh consent.                                                                 |
| `enabled`       | Optional. `false` turns off the banner and all services while keeping the configuration.                                                                                                              |

On a bilingual website, set `privacyPolicy` and `description` for the second language in its file, for example `site.de.yaml`. `services`, `revision` and `enabled` apply to all languages and belong only in `site.yaml`.

Visitors are asked again when you increase `revision`, add or remove a service, change a service's `id` or `name`, or change the GA4 measurement ID. Other changes, such as the Matomo address, keep the saved choice.
