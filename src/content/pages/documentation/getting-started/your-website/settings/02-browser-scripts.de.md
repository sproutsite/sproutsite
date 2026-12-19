---
tone: muted
---

## Browser-Skripte für alle Seiten einbinden

Mit einem globalen Skript kannst du Browser-Funktionen für alle Seiten ergänzen. Für optionale Statistikdienste wie Matomo gilt die Anleitung zum [Cookie-Banner](/dokumentation/einstieg/deine-website/cookie-banner/). Zum Ausprobieren lege in deinem Website-Projekt den Ordner `src/site-scripts/` an und speichere dieses Beispiel als `src/site-scripts/example.ts`.

```ts
document.documentElement.dataset.siteScript = 'loaded';
```

Führe `npm run build` und anschließend `npm run preview` aus. Öffne eine beliebige Seite und untersuche das `<html>`-Element in den Entwicklerwerkzeugen deines Browsers. Es sollte das Attribut `data-site-script="loaded"` haben. Danach kannst du die Beispieldatei löschen und die Website neu bauen. `npm run dev` überspringt globale Browser-Skripte.

Der Build importiert die `.ts`-Dateien direkt im Ordner in der Reihenfolge ihrer Dateinamen. Das gemeinsame Browser-Modul steht im `<head>` jeder von Astro gerenderten HTML-Seite, einschließlich Sprachvarianten, Landingpages und Fehlerseiten. Dateien aus `public/` werden unverändert kopiert. Lege Hilfsdateien in einem Unterordner ab und importiere sie aus einem Skript im Hauptordner. Typdeklarationen (`.d.ts`) werden übersprungen. Fehlt der Ordner oder enthält er keine passenden Dateien, entfällt das Modul.

Aktualisiere in einer bestehenden Starter-Website `sproutsite` auf eine Version mit dieser Funktion und lege dann den Ordner an. Die vorhandene Astro-Konfiguration greift ihn automatisch auf. In deinem Website-Repository kannst du den Ordner einchecken, damit er auch bei CI-Builds verfügbar ist. Das Sproutsite-Demo-Repository ignoriert den Ordner und verwendet die Skripte aus seiner lokalen Build-Umgebung.
