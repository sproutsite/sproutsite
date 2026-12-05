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

Lege den TypeScript-Adapter unter `src/site-scripts/consent/` ab. Wenn du Matomo bisher direkt aus `src/site-scripts/matomo.ts` startest, verschiebe den Startcode in den Adapter. Skripte direkt in `src/site-scripts/` werden automatisch ausgeführt. Andere Tags, Einbettungen oder vom Server gesetzte Cookies musst du separat anbinden, wenn sie eine Einwilligung brauchen.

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

Bei Matomo initialisierst du den Tracker nach Zustimmung und nutzt seine Tracking-Einwilligung für den Widerruf. Bei Google Analytics können die Google-Tags im Basic Consent Mode bis zur Zustimmung blockiert bleiben. Die anbieterspezifische Einrichtung liegt im Website-Projekt. [Matomo-Schnittstelle zur Einwilligung](https://developer.matomo.org/guides/tracking-consent) · [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en)

### Besucherstatistik in der Sproutsite-Demo ein- oder ausschalten

Im Sproutsite-Repository schaltest du Abfrage und Matomo für den nächsten Build über die lokale `.env` aus.

```dotenv
SPROUTSITE_STATISTICS_ENABLED=false
```

`true` aktiviert die Besucherstatistik und setzt den lokalen Adapter `src/site-scripts/consent/matomo.ts` voraus. Ohne Eintrag erkennt die Demo den Adapter automatisch. Eine gleichnamige Umgebungsvariable beim Build, etwa in CI, hat Vorrang vor `.env`. Führe nach einer Änderung erneut `npm run build` aus. In eigenständigen Websites steuerst du die Funktion über `statisticsConsent` in `astro.config.ts`, wie oben beschrieben.

### Den Build prüfen

Führe `npm run build` und `npm run preview` aus. Prüfe in einem frischen Browserprofil, dass der Dienst vor einer Auswahl und nach Ablehnung keine Anfragen sendet und keine Tracking-Cookies setzt. Erlaube Statistik und prüfe, ob der Dienst startet. Widerrufe über die Datenschutzeinstellungen und prüfe, ob Anfragen ausbleiben und die Tracking-Cookies entfernt werden. Lade nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen. Die [Anleitung zur Website-Suche](/dokumentation/einstieg/deine-website/suche/) erklärt, wie du Suchanfragen erfassen kannst.
