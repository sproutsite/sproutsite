---
tone: muted
---

## Test consent and withdrawal

Open the site in a private window. In the Network tab of your browser’s developer tools, filter requests by your Matomo domain. Decline analytics and navigate to another page. You should see no requests to Matomo.

Open **Privacy settings** in the footer, allow analytics, and run a search. You should now see requests. Withdraw consent and repeat the search. Sproutsite stops tracking and clears the Matomo cookies.

Use `colors.consent` to choose background and text colors for the [cookie banner](/documentation/getting-started/your-website/cookie-banner/) independently of your other brand colors.
