---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik registrierst du jeden Dienst in `createSproutsiteConfig()` in der `astro.config.ts` deiner Website. Das Beispiel ist für eine zweisprachige Website. Bei einer einsprachigen Website genügt ein einzelner Pfad. Gib die Pfade ohne Basispfad und Sprachpräfix an.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Ohne `statisticsConsent` bleibt die Funktion ausgeschaltet. Bei `npm run build` ergänzt Sproutsite auf den gerenderten Seiten die Abfrage und eine Schaltfläche für die Datenschutzeinstellungen. Beschreibe mit `description`, was die eingerichteten Dienste messen. Verwende dafür einen Text oder bei einer zweisprachigen Website `{ en, de }`. Besucher können Statistik erlauben, ablehnen oder ihre Auswahl später ändern. Der Browser speichert beide Entscheidungen für 180 Tage im lokalen Speicher. Eine Änderung der Dienstliste macht die gespeicherte Auswahl ungültig. Erhöhe `revision`, wenn eine Änderung am Umfang oder Zweck der Datenerfassung eine neue Einwilligung erfordert.

### Einen Dienst anbinden

Lege den TypeScript-Adapter unter `src/site-scripts/consent/` ab und registriere ihn in `statisticsConsent.services`. Beim Build werden nur die `.ts`-Dateien direkt in `src/site-scripts/` automatisch als Seitenskripte eingebunden. Für die Dateien im Unterordner `consent/` übernimmt die Einwilligungsverwaltung das Laden. Andere Tags, Einbettungen oder vom Server gesetzte Cookies musst du separat anbinden, wenn sie eine Einwilligung brauchen.

Der Adapter exportiert ein Standardobjekt mit `start(signal)` und `stop()`. Initialisiere den Dienst und registriere seine Listener in `start`. Prüfe das Abbruchsignal nach jedem asynchronen Ladevorgang und gib es an Browser-Listener weiter. Verwende in `stop` die Schnittstelle des Anbieters, um weitere Messungen zu beenden und seine Tracking-Cookies zu entfernen. Sproutsite lädt den Adapter erst nach Zustimmung und bricht sein Signal bei einem Widerruf ab. Halte in der Datenschutzerklärung fest, welche Dienste welche Daten erfassen.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

export default {
    start(signal) {
        // Dienst hier laden und seine Listener mit { signal } registrieren.
    },
    stop() {
        // Messungen beenden und die Tracking-Cookies des Dienstes entfernen.
    },
} satisfies StatisticsConsentAdapter;
```

Für andere Statistikdienste gilt dieselbe Adapter-Schnittstelle. Wie du den Dienst startest, stoppst und seine Cookies löschst, richtet sich nach dem jeweiligen Anbieter. Die Adapter liegen in deinem Website-Projekt.

### Vom Matomo-Snippet zum Einwilligungsadapter

Das HTML-Snippet aus Matomo lädt `matomo.js` und erfasst einen Seitenaufruf, sobald der Browser den `<script>`-Block ausführt. Verwende das Snippet als Vorlage für die Einstellungen und übernimm sie in `src/site-scripts/consent/matomo.ts`.

| Im Matomo-Snippet                        | Im Sproutsite-Adapter                                                                                                                                           |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `u`, `setTrackerUrl` und `setSiteId`     | Übernimm die Matomo-Basis-URL mit `https://` und die Site-ID. Die Basis-URL liefert `matomo.js` und bestimmt die Adresse von `matomo.php`.                      |
| `setExcludedQueryParams`                 | Übernimm die Liste der auszuschließenden URL-Parameter in die Tracker-Konfiguration.                                                                            |
| `trackPageView` und `enableLinkTracking` | Führe die Aufrufe in `start(signal)` nach dem Laden des Trackers und nach `setConsentGiven` aus. Prüfe vorher `signal.aborted`.                                 |
| Einfügen von `matomo.js`                 | Lege das externe `<script>`-Element in `start(signal)` oder einer von dort aufgerufenen Funktion an. Setze vorher `requireConsent` in die Matomo-Warteschlange. |

Bei einem Widerruf beendet `stop()` die Messung über Matomos Einwilligungs-Schnittstelle und entfernt dessen Tracking-Cookies. Der Listener für `sproutsite:search` ist eine separate Ergänzung für die [interne Website-Suche](/dokumentation/einstieg/deine-website/suche/). [Matomo-Schnittstelle zur Einwilligung](https://developer.matomo.org/guides/tracking-consent)

Wenn du bereits `src/site-scripts/matomo.ts` verwendest, ersetze die automatisch gestartete Datei durch den Adapter im Unterordner `consent/` und registriere den neuen Pfad wie im Beispiel oben. Entferne außerdem eventuell vorhandene Kopien des HTML-Snippets aus deinem Layout oder Tag Manager, damit Matomo nur über den Adapter startet.

### Google Analytics 4 anbinden

Lege `src/site-scripts/consent/google-analytics.ts` in deinem Website-Projekt an und registriere die Datei in der `astro.config.ts` unter `statisticsConsent.services`.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    entry: './src/site-scripts/consent/google-analytics.ts',
}
```

1. Initialisiere in `start(signal)` das Google-Tag mit deiner GA4-Mess-ID (`G-…`). Verwende den Basic Consent Mode. Lade `gtag.js` erst nach Zustimmung, setze die Standardwerte für die Einwilligung auf `denied` und aktualisiere `analytics_storage` auf `granted`, bevor du die Mess-ID konfigurierst. Die Einwilligung für Werbung bleibt bei dieser reinen Statistik-Einbindung auf `denied`. Wenn du auf das Laden des Skripts wartest, prüfe vor dem Start der Messung `signal.aborted`. [Google Consent Mode einrichten](https://developers.google.com/tag-platform/security/guides/consent) · [Basic Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en)
2. Setze in `stop()` die `ga-disable-`-Eigenschaft für deine Mess-ID auf `window` auf `true`. Aktualisiere `analytics_storage` auf `denied` und lass die GA4-Cookies deiner Einbindung ablaufen. Bei den Standardnamen sind das `_ga` und `_ga_<container-id>`. Verwende dieselbe Cookie-Domain und denselben Pfad wie beim Setzen. Setze die Deaktivierung zurück, wenn der Besucher erneut zustimmt. [Google Analytics deaktivieren](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics) · [GA4-Cookies](https://support.google.com/analytics/answer/11397207?hl=de)
3. Wenn dein Server eine Content Security Policy setzt, erlaube die Google-Endpunkte, die deine Einbindung benötigt. Prüfe in einem frischen Browserprofil im Netzwerk-Tab, dass `gtag.js` und Messanfragen erst nach Zustimmung erscheinen und nach Ablehnung ausbleiben. Prüfe nach einem Widerruf, dass die Messung endet und die GA4-Cookies entfernt werden. [CSP-Anleitung von Google](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)

### Besucherstatistik in der Sproutsite-Demo ein- oder ausschalten

Im Sproutsite-Repository schaltest du Abfrage und Matomo für den nächsten Build über die lokale `.env` aus.

```dotenv
SPROUTSITE_STATISTICS_ENABLED=false
```

`true` aktiviert die Besucherstatistik und setzt den lokalen Adapter `src/site-scripts/consent/matomo.ts` voraus. Ohne Eintrag erkennt die Demo den Adapter automatisch. Eine gleichnamige Umgebungsvariable beim Build, etwa in CI, hat Vorrang vor `.env`. Führe nach einer Änderung erneut `npm run build` aus. In eigenständigen Websites steuerst du die Funktion über `statisticsConsent` in `astro.config.ts`, wie oben beschrieben.

### Den Build prüfen

Für Layout-Tests kannst du `previewInDev: true` unter `statisticsConsent` setzen. Mit `enabledInBuild: false` kannst du gleichzeitig die Statistik im fertigen Build ausschalten. Bei `npm run dev` erscheint die Abfrage bei jedem Neuladen. Du kannst beide Schaltflächen ausprobieren. Der Browser speichert dabei keine Entscheidung und lädt keine Statistik-Adapter.

In der Sproutsite-Demo steuerst du diese Vorschau in `.env` mit `SPROUTSITE_STATISTICS_PREVIEW_IN_DEV=true` oder `false`. Starte den Dev-Server nach der Änderung neu. Ohne diesen Eintrag folgt die Vorschau dem Schalter `SPROUTSITE_STATISTICS_ENABLED` beziehungsweise der automatischen Erkennung des lokalen Adapters.

Führe `npm run build` und `npm run preview` aus. Prüfe in einem frischen Browserprofil, dass der Dienst vor einer Auswahl und nach Ablehnung keine Anfragen sendet und keine Tracking-Cookies setzt. Erlaube Statistik und prüfe, ob der Dienst startet. Widerrufe über die Datenschutzeinstellungen und prüfe, ob Anfragen ausbleiben und die Tracking-Cookies entfernt werden. Lade nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen. Die [Anleitung zur Website-Suche](/dokumentation/einstieg/deine-website/suche/) erklärt, wie du Suchanfragen erfassen kannst.
