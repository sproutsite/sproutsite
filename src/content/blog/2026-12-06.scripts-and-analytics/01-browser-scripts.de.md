---
tone: default
---

## Ein TypeScript-Skript auf allen Seiten laden

Lege in deinem Website-Projekt die Datei `src/site-scripts/example.ts` an. Für den ersten Versuch genügt eine Zeile, die im Browser eine sichtbare Spur hinterlässt.

```ts
document.documentElement.dataset.siteScript = 'loaded';
```

Starte `npm run build` und dann `npm run preview`. Im Inspektor des Browsers trägt das `<html>`-Element jetzt das Attribut `data-site-script="loaded"`. Der Build bündelt TypeScript-Dateien direkt in `src/site-scripts/` als gemeinsames Browser-Modul und bindet es auf allen von Astro gerenderten Seiten ein. Dazu gehören auch Sprachvarianten und Fehlerseiten. `npm run dev` überspringt dieses globale Modul. Hilfsdateien kannst du in einem Unterordner ablegen und gezielt importieren.

[Anleitung für globale Browser-Skripte](/dokumentation/einstieg/deine-website/einstellungen/#02-browser-scripts-de-browser-skripte-f%C3%BCr-alle-seiten-einbinden)
