---
tone: muted
---

## Ein Foto neben dem Hero-Text platzieren

Seit Sproutsite 0.8.7 kannst du bei allen drei Hero-Größen ein [Bild neben dem Text](/showcase/heroes/image/) anzeigen. Auf der Kursseite zeigt die Töpferei eine handgeformte Schale. So sehen Interessierte schon vor der Anmeldung, was sie selbst töpfern können.

Für dieses Beispiel speicherst du das Foto im Ordner der Kursseite unter `_assets/schale.jpg`. In der Datei `hero.md` gibst du den Bildpfad und den Alternativtext an.

```markdown
---
title: Deine erste Schale
eyebrow: Töpferkurs für Einsteiger
type: big
image: ./_assets/schale.jpg
imageAlt: Handgeformte Schale aus rotem Ton mit türkis glasierter Innenseite
---

Am Samstag formst du deine Schale von Hand und wählst die Glasur aus. Wir brennen sie für dich. Zwei Wochen später kannst du sie abholen.
```

`image` und `imageAlt` gehören zusammen. Im Beispiel beschreibt der Alternativtext das Material und die Glasur. Für eine rein dekorative Fläche wie die Welle auf dieser Website gibt es weiterhin `background-image`.
