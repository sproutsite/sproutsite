---
tone: muted
---

## Das Theme mit deinen Inhalten testen

Seit 0.7.4 kannst du das Theme in `src/content/site.yaml` wählen. Setze dort auf der obersten Ebene beispielsweise `theme: minimal`. Starte die Vorschau mit `npm run dev` und öffne neben der Startseite eine längere Unterseite auf dem Smartphone. Wiederhole den Vergleich mit `theme: immersive` und `theme: default`. Deine Markdown-Dateien und URLs bleiben gleich.

Eigene Farben unter `colors` haben Vorrang vor der Palette des Themes. Wenn ein älteres Projekt das Design direkt in `src/themes/website/theme.ts` festlegt, stelle es zuerst auf [`siteTheme`](/dokumentation/einstieg/deine-website/eigenes-theme/) um.
