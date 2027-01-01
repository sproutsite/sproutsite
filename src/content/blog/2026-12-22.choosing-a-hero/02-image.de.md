---
tone: muted
---

## Ein Foto neben dem Hero-Text platzieren

Seit Sproutsite 0.8.7 kannst du bei allen drei Hero-Größen ein [Bild neben dem Text](/showcase/heroes/image/) anzeigen. Ein Foto zeigt schon vor dem ersten Scrollen, worum es auf der Seite geht.

Für dieses Beispiel speicherst du das Foto im Ordner der Seite unter `_assets/workshop.jpg`. In der Datei `hero.md` gibst du den Bildpfad und den Alternativtext an.

```markdown
---
title: Workshop für Einsteiger
eyebrow: Eintägiger Workshop
type: big
image: ./_assets/workshop.jpg
imageAlt: Vier Teilnehmende arbeiten an einem Tisch mit Laptops und Notizen
---

An einem Tag lernst du die Grundlagen und wendest sie in kurzen Übungen an. Die Unterlagen erhältst du anschließend per E-Mail.
```

`image` und `imageAlt` gehören zusammen. Im Beispiel beschreibt der Alternativtext, was auf dem Foto zu sehen ist. Für eine rein dekorative Fläche wie die Welle auf dieser Website gibt es weiterhin `background-image`.
