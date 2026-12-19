---
tone: muted
---

## Enable Matomo

Sproutsite includes Matomo. Enter your Matomo address and site ID; no script file is needed. Matomo shows both in your tracking code under **Administration → Websites → Tracking Code**: the address is the value of `var u`, the site ID the value in `setSiteId`.

```yaml
statistics:
    services:
        - id: matomo
          name: Matomo
          provider: matomo
          url: https://matomo.example.com/
          siteId: '1'
          # Optional:
          cookies: false
          excludedQueryParams: [fbclid, gclid, msclkid]
```

| Field                 | Accepted values                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`                 | Required. Your Matomo address with `https://` and a trailing slash.                                                                           |
| `siteId`              | Required. The site ID from Matomo, for example `'1'`.                                                                                         |
| `cookies`             | Optional. `false` measures without Matomo cookies. Default: `true`.                                                                           |
| `excludedQueryParams` | Optional. URL parameters that Matomo removes from recorded page addresses, for example campaign parameters.                                   |
| `scriptUrl`           | Optional. The address of `matomo.js` when your tracking code loads it from elsewhere, as some Matomo Cloud setups do from `cdn.matomo.cloud`. |

After consent, Sproutsite loads Matomo, records the page view and enables tracking for downloads and outbound links. Searches in the [website search](/documentation/getting-started/your-website/search/) are recorded as Matomo site searches. When visitors withdraw consent, measurement stops and the Matomo cookies are deleted. Sproutsite uses Matomo's consent API for this. [Matomo tracking consent API](https://developer.matomo.org/guides/tracking-consent)

Remove the Matomo snippet from your layout or tag manager so Matomo isn’t loaded twice. If you already use your own Matomo script, you can replace it with this entry: keep the same `id` and `name` so visitors keep their choice, then delete the script file. Describe Matomo in your privacy policy, including whether it sets cookies.

### Need more than the built-in entry?

For Matomo Tag Manager, additional `_paq` commands such as `setDomains` or `setCookieDomain`, or a different way of loading Matomo, convert your tracking code into your own adapter.

[Use your own Matomo script](/documentation/getting-started/your-website/cookie-banner/custom-script/)
