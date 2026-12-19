---
tone: default
---

## Verify the built website

The `npm run dev` command uses the same consent flow as the production build. After you allow analytics, the browser loads the configured services locally as well. The browser remembers your choice between reloads. Select **Privacy settings** in the footer to reopen the banner.

Run `npm run build` and `npm run preview`. In a clean browser profile, check that the service makes no requests and creates no tracking cookies before a choice or after declining. Allow analytics and check that the service starts. Use Privacy settings to withdraw, then verify that requests stop and tracking cookies are removed. Reload after both choices to check that the browser remembers them. For internal search measurements, see the [website search guide](/documentation/getting-started/your-website/search/).
