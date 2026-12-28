---
tone:
    odd: default
    even: muted
fullWidth: true
---

## Use Google Maps instead

**When to use:** When your visitors know Google Maps better or you want Google's satellite view and directions. Google Maps finds the place by its address; coordinates are optional.

**Ask your agent:** “Show our office on a Google Maps map. The key is already in .env.”

Google Maps needs a key for the Maps Embed API. Embedding the map is free, but the key requires a Google Cloud account with a billing account. Create it once:

1. In the [Google Cloud console](https://console.cloud.google.com/), create a project, enable the **Maps Embed API** and create an API key.
2. Restrict the key: under application restrictions choose **Websites** and enter your domain, for example `https://www.example.com/*`; under API restrictions allow only the **Maps Embed API**. Add `http://localhost:4321/*` if you want to load the map in the local preview.
3. Add the key to the website's private `.env`, never to a content file: `GOOGLE_MAPS_EMBED_KEY="…"`.

The key becomes visible in the map address after the click, because Google requires it there. The restrictions from step 2 keep other websites from using it. Without the key, the local preview shows a note on the placeholder instead of the load button, and the build stops with an error. This Showcase has no key, so this example shows only the code.

```mdx
import { MapEmbed } from 'sproutsite/components';

<MapEmbed
    provider="google"
    title="Ferncastle IT in Dresden"
    address="Altmarkt, 01067 Dresden"
    privacyPolicy="/privacy-policy/"
/>
```
