---
tone: default
---

## Einen eigenen Adapter anbinden

Den meisten Websites genügt der [eingebaute Eintrag für Matomo oder Google Analytics 4](/dokumentation/einstieg/deine-website/cookie-banner/). Einen eigenen Adapter schreibst du, wenn du den Matomo Tag Manager nutzt, Matomo-Befehle brauchst, die der eingebaute Eintrag nicht bietet, oder einen anderen Statistikdienst anbindest.

Trage den Dienst ohne `provider` in `statistics.services` in der `site.yaml` ein:

```yaml
statistics:
    services:
        - id: matomo
          name: Matomo
```

Sproutsite lädt dann den Adapter `src/site-scripts/consent/<id>.ts`, hier `src/site-scripts/consent/matomo.ts`. Fehlt die Datei, bricht der Build mit einer Fehlermeldung ab. Beim Build werden nur die `.ts`-Dateien direkt in `src/site-scripts/` automatisch als Seitenskripte eingebunden. Für die Dateien im Unterordner `consent/` übernimmt die Einwilligungsverwaltung das Laden. Andere Tags, Einbettungen oder vom Server gesetzte Cookies musst du separat anbinden, wenn sie eine Einwilligung brauchen.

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
