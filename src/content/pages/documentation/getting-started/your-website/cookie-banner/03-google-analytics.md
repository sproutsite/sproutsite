---
tone: default
---

## Enable Google Analytics 4

Add this entry to `statistics.services` in `site.yaml` and replace the placeholder with your GA4 web stream measurement ID. Use the entry on its own for Google Analytics 4, or add it alongside the Matomo entry. The banner lists all configured services and applies the visitor's decision to them together.

```yaml
statistics:
    services:
        - id: google-analytics
          name: Google Analytics 4
          provider: google-analytics
          measurementId: G-XXXXXXXXXX
```

Sproutsite supports one built-in GA4 entry per website. The adapter loads the Google tag in Basic Consent Mode after opt-in. It grants analytics storage and keeps advertising consent denied. When visitors withdraw consent, it disables tracking and removes the GA4 cookies it set. Changing the measurement ID prompts visitors again. Remove separate GA4 tags for this measurement ID from your layout or tag manager. [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en) · [Disable Google Analytics](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics)

Describe Google Analytics in your website's privacy policy. If your server sets a Content Security Policy (CSP), allow the Google domains your setup needs. [Google's CSP guide](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)
