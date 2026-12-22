---
tone:
    odd: default
    even: muted
---

## Details zur Umsetzung

Alle Varianten nutzen dieselben Felder in `hero.md`; `type` wählt die Größe.

| Einstellung                                         | Wirkung                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `type`                                              | Wählt die Größe im Standard-Theme.                                                                            |
| `title`, `titleHighlight`                           | Setzen die sichtbare H1 und heben bei Bedarf einen Teil des Titels hervor.                                    |
| `eyebrow`, `claim`, `tagline`                       | Ergänzen eine Zeile über dem Titel, eine Aussage darunter und einen kurzen Abschluss nach den Aktionen.       |
| Markdown unter dem Frontmatter                      | Liefert den Einleitungstext.                                                                                  |
| `actions`                                           | Fügt bis zu zwei Buttons mit Link und Variante `primary` oder `secondary` hinzu.                              |
| `tone`, `classes`                                   | Wählen die Farbvariante `default`, `muted` oder `brand` und erlauben seitenspezifische Theme-Klassen.         |
| `background-image`                                  | Übernimmt standardmäßig das Bild aus `site.yaml`. Ein Pfad ersetzt es für diese Seite, `null` blendet es aus. |
| `background-position`, `background-position-mobile` | Legen den Bildausschnitt für große und schmale Bildschirme fest.                                              |
| `image`, `imageAlt`                                 | Zeigen ein beschriebenes Inhaltsbild neben dem Text, auf dem Smartphone darunter.                             |

Die [Hero-Anleitung](/dokumentation/einstieg/deine-website/hero/) erklärt globale Vorgaben und lokale Überschreibungen. In der [Inhaltsreferenz](/dokumentation/inhalte/) stehen alle Felder.

[Zurück zum Showcase](/showcase/)
