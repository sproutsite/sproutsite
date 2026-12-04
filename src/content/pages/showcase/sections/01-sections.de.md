---
tone: muted
fullWidth: true
---

## So passt du es an

**So sagst du es deinem Agenten:**

- „Gib dem Abschnitt ‚Warum wir‘ einen dezent grauen Hintergrund.“
- „Hebe den Abschnitt mit dem Kontaktaufruf in der Markenfarbe hervor.“
- „Nutze für den Abschnitt mit unseren drei Paketen die volle Inhaltsbreite.“

### Details zur Umsetzung

Jede nummerierte Inhaltsdatei erzeugt einen eigenen Seitenabschnitt. Die folgenden Beispiele sind echte Sections: Ihre Hintergrundfarbe und äußere Inhaltsbreite werden durch das Frontmatter der jeweiligen Datei bestimmt. Die Vorschau zeigt den Inhalt; unter „Code“ steht die vollständige Markdown-Datei für einen entsprechenden Abschnitt. Speichere sie unter einem Namen wie `10-beispiel.md` direkt im Seitenverzeichnis.

Drei Beispiele zeigen die Farbvarianten, zwei weitere vergleichen Lesebreite und volle Inhaltsbreite. Die letzten drei Sections zeigen `spacing: small`, `default` und `large`: auf Desktop halbierter, bisheriger oder verdoppelter Innenabstand oben und unten. Unter 64 rem bleibt der Abstand für alle Varianten gleich.

**Atomic Design:** Organism `Section`. Der gemeinsame Seitenaufbau rendert die Inhaltsdateien als Sections.

Komponentenpfad unter `src/themes/default/components/`: `organisms/Section/`.
