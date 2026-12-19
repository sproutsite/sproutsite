---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik mit Einwilligungsabfrage (oft Cookie-Banner genannt) registrierst du jeden Dienst in `createSproutsiteConfig()` in der `astro.config.ts` deiner Website. Das Beispiel ist für eine zweisprachige Website. Bei einer einsprachigen Website genügt ein einzelner Pfad. Gib die Pfade ohne Basispfad und Sprachpräfix an.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Ohne `statisticsConsent` bleibt die Funktion ausgeschaltet. Mit der Option ergänzen `npm run dev` und `npm run build` auf jeder Seite die Abfrage und in der Fußzeile die Schaltfläche **Datenschutzeinstellungen**. Besucher können Statistik erlauben, ablehnen oder ihre Auswahl später ändern. Der Browser speichert beide Entscheidungen für 180 Tage im lokalen Speicher. Passt ein Wert nicht zu dieser Tabelle, bricht der Build mit einer Fehlermeldung ab.

| Option           | Erlaubte Werte                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `revision`       | Pflicht. Eine positive ganze Zahl, zum Beispiel `1`.                                                                                        |
| `privacyPolicy`  | Pflicht. Ein Pfad, der mit `/` beginnt und endet und Kleinbuchstaben, Ziffern und Bindestriche enthält, oder `{ en, de }`.                  |
| `services`       | Pflicht. Mindestens ein Dienst-Eintrag.                                                                                                     |
| `id`             | Pflicht für jeden Dienst. Kleinbuchstaben und Ziffern, getrennt durch einzelne Bindestriche, zum Beispiel `matomo`. In der Liste eindeutig. |
| `name`           | Pflicht für jeden Dienst. Der Name, den der Banner anzeigt.                                                                                 |
| `entry`          | Bei eigenen Adaptern. Pfad einer `.ts`-Datei in `src/site-scripts/consent/`, beginnend mit `./`. Jede Datei nur einmal.                     |
| `provider`       | Bei Google Analytics 4: `google-analytics`. Höchstens ein solcher Dienst pro Website.                                                       |
| `measurementId`  | Bei Google Analytics 4: die Mess-ID, beginnend mit `G-`.                                                                                    |
| `description`    | Optional. Bannertext, der beschreibt, was die Dienste messen, als Text oder `{ en, de }`. Ohne ihn zeigt der Banner seinen Standardtext.    |
| `enabledInBuild` | Optional. `false` schaltet Banner und alle Dienste in Dev und Build aus; die Konfiguration bleibt erhalten.                                 |

Besucher werden erneut gefragt, wenn du `revision` erhöhst, einen Dienst hinzufügst oder entfernst, `id` oder `name` eines Dienstes änderst oder die GA4-Mess-ID wechselst. Änderungen am Code eines Adapters behalten die gespeicherte Auswahl bei. Erhöhe `revision`, wenn eine Änderung am Umfang oder Zweck der Datenerfassung eine neue Einwilligung erfordert.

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
