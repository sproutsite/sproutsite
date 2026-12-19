---
tone: default
---

## Google Analytics 4 einschalten

Füge diesen Eintrag in `statistics.services` in der `site.yaml` ein und ersetze den Platzhalter durch die Mess-ID deines GA4-Web-Datenstreams. Verwende den Eintrag allein für Google Analytics 4 oder zusätzlich zum Matomo-Eintrag. Der Banner zeigt alle konfigurierten Dienstnamen an und die Entscheidung gilt gemeinsam für diese Dienste.

```yaml
statistics:
    services:
        - id: google-analytics
          name: Google Analytics 4
          provider: google-analytics
          measurementId: G-XXXXXXXXXX
```

Sproutsite unterstützt einen eingebauten GA4-Eintrag pro Website. Der Adapter lädt das Google-Tag im Basic Consent Mode erst nach Zustimmung. Er erlaubt dann den Statistik-Speicher und lässt die Werbeeinwilligungen deaktiviert. Bei Widerruf deaktiviert er die Messung und entfernt die von ihm gesetzten GA4-Cookies. Ändert sich die Mess-ID, fragt der Banner erneut nach. Entferne separate GA4-Tags für diese Mess-ID aus dem Layout oder Tag Manager. [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en) · [Google Analytics deaktivieren](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics)

Beschreibe Google Analytics in der Datenschutzerklärung deiner Website. Wenn dein Server eine Content Security Policy (CSP) setzt, erlaube die Google-Domains, die deine Einbindung benötigt. [CSP-Anleitung von Google](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)
