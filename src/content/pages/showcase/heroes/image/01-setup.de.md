## Hero konfigurieren

Setze `image` auf ein lokales Bild neben deinen Inhalten und beschreibe es in `imageAlt`. Ab einer Breite von 64rem steht das Bild neben dem Text, auf kleineren Bildschirmen folgt es unter dem Text. Astro optimiert das Bild und liefert für jeden Bildschirm eine passende Größe.

```markdown
---
title: IT-Betreuung für kleine Büros
eyebrow: Northfield IT
type: big
tone: brand
image: ../_assets/hero-image-services.png
imageAlt: Drei Leistungskarten mit Häkchen auf einer weißen Plattform, die mittlere Karte mit einem Stern markiert.
actions:
    - label: Erstgespräch buchen
      href: '#setup-hero-konfigurieren'
      variant: primary
    - label: Varianten vergleichen
      href: /showcase/heroes/
      variant: secondary
---

Wir richten eure Geräte ein, halten die Datensicherung am Laufen und beantworten Fragen noch am selben Tag. Ein fester Monatspreis für bis zu 25 Arbeitsplätze.
```

`image` und `imageAlt` gehören zusammen; die Prüfung meldet einen Fehler, wenn eines davon fehlt. Das Bild ist Teil des Inhalts, deshalb beschreibt `imageAlt`, was darauf zu sehen ist. Für einen rein dekorativen Hintergrund nutzt du stattdessen `background-image`.

[Alle Hero-Varianten](/showcase/heroes/)
