---
tone: muted
---

## Matomo einschalten

Matomo ist in Sproutsite eingebaut. Trage deine Matomo-Adresse und die Website-ID ein; eine Skriptdatei brauchst du nicht. Beides zeigt Matomo in deinem Tracking-Code unter **Administration → Websites → Tracking-Code**: Die Adresse ist der Wert von `var u`, die Website-ID der Wert in `setSiteId`.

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

| Feld                  | Erlaubte Werte                                                                                                                                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`                 | Pflicht. Deine Matomo-Adresse mit `https://` und abschließendem Schrägstrich.                                                                               |
| `siteId`              | Pflicht. Die Website-ID aus Matomo, zum Beispiel `'1'`.                                                                                                     |
| `cookies`             | Optional. `false` misst ohne Matomo-Cookies. Standard: `true`.                                                                                              |
| `excludedQueryParams` | Optional. URL-Parameter, die Matomo aus den erfassten Seitenadressen entfernt, zum Beispiel Kampagnenparameter.                                             |
| `scriptUrl`           | Optional. Die Adresse von `matomo.js`, wenn dein Tracking-Code das Skript von woanders lädt, wie manche Matomo-Cloud-Installationen von `cdn.matomo.cloud`. |

Nach der Zustimmung lädt Sproutsite Matomo, erfasst den Seitenaufruf und misst Downloads und ausgehende Links. Suchen in der [Website-Suche](/dokumentation/einstieg/deine-website/suche/) erfasst Matomo als interne Suchen. Widerrufen Besucher ihre Einwilligung, endet die Messung und die Matomo-Cookies werden gelöscht. Sproutsite nutzt dafür die Einwilligungs-Schnittstelle von Matomo. [Matomo-Tracking-Consent-API](https://developer.matomo.org/guides/tracking-consent)

Entferne das Matomo-Snippet aus deinem Layout oder Tag Manager, damit Matomo nicht doppelt lädt. Nutzt du bereits ein eigenes Matomo-Skript, kannst du es durch diesen Eintrag ersetzen: Behalte `id` und `name` bei, damit Besucher ihre Auswahl behalten, und lösche dann die Skriptdatei. Beschreibe Matomo in deiner Datenschutzerklärung, auch ob es Cookies setzt.

### Mehr als der eingebaute Eintrag nötig?

Für den Matomo Tag Manager, weitere `_paq`-Befehle wie `setDomains` oder `setCookieDomain` oder eine andere Art, Matomo zu laden, wandelst du deinen Tracking-Code in einen eigenen Adapter um.

[Eigenes Matomo-Skript verwenden](/dokumentation/einstieg/deine-website/cookie-banner/eigenes-skript/)
