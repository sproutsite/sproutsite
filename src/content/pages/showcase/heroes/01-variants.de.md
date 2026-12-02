## Drei Hero-Varianten

- [Kompakter Hero (`small`)](/showcase/hero/small/) – Für Inhaltsseiten, auf denen der nächste Abschnitt schnell sichtbar sein soll. `small` ist die Voreinstellung.
- [Großer Hero (`big`)](/showcase/hero/big/) – Für Startseiten und Themeneinstiege. Auf breiten Bildschirmen erhält der Titel mehr Platz nach oben.
- [Vollbild-Hero (`fullscreen`)](/showcase/hero/) – Für Landingpages. Navigation und Hero füllen den ersten Bildschirm. Bei längeren Inhalten wächst der Hero mit.

### Was du einstellen kannst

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

Die [Hero-Anleitung](/dokumentation/einstieg/deine-website/hero/) erklärt globale Vorgaben und lokale Überschreibungen. In der [Inhaltsreferenz](/dokumentation/inhalte/) stehen alle Felder.

[Zurück zum Showcase](/showcase/)
