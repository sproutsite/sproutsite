## What “Always load” means

Choosing “Always load YouTube” lets the browser load YouTube players automatically on this site for 180 days. The videos won’t start playing on their own. The browser keeps separate choices for OpenStreetMap and Google Maps.

Visitors can withdraw permission for an individual service below the loaded content. To give them one place to review all their choices, add this component to the MDX section of your privacy policy that covers embedded content.

```mdx
import { EmbedConsent } from 'sproutsite/components';

<EmbedConsent />
```

[`EmbedConsent`](/documentation/content/#site-config-withdraw-stored-map-and-video-choices) lists the saved permissions and their expiration dates. One button lets visitors withdraw all map and video permissions at once.
