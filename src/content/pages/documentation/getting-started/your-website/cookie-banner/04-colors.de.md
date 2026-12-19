---
tone: muted
---

## Die Farben des Banners ändern

Der Banner nutzt wie der Footer deine Markenfarben aus `colors.brand`. Für eigene Farben ergänze die optionale Gruppe `consent` im `colors`-Block von `src/content/site.yaml`:

```yaml
colors:
    consent:
        background: '#f5f7fa'
        backgroundEnd: '#e2e8f0'
        content: '#0b1f3a'
```

| Einstellung             | Wo sie verwendet wird                                            | Ohne Angabe                                                                                   |
| ----------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `consent.background`    | Anfang des Banner-Hintergrunds                                   | `brand.background`                                                                            |
| `consent.backgroundEnd` | Ende des Banner-Hintergrunds                                     | `consent.background`, der Hintergrund bleibt also einfarbig; ohne beide `brand.backgroundEnd` |
| `consent.content`       | Text, Links, Symbole, Rahmen und die Kontur des Ablehnen-Buttons | `brand.content`                                                                               |

Alle Felder sind optional. Ohne `consent`-Gruppe bleibt der Banner, wie er ist. Der Zustimmen-Button behält die Farben von `primary`. Verwende Hex-Werte in Anführungszeichen ohne Transparenz, wie überall in `colors`. Eine Sprachdatei wie `site.en.yaml` erbt diese Farben und kann einzelne Felder überschreiben.

Der Build prüft, dass die Textfarbe gegenüber beiden Hintergrundfarben mindestens 4,5:1 erreicht, auch bei Werten, die aus `brand` übernommen werden. Wenn du einen hellen Hintergrund wählst, setze auch eine dunkle `content`-Farbe; sonst scheitert die weiße Markenschrift an dieser Prüfung. Die übrigen Farbeinstellungen findest du unter [Deine Farben](/dokumentation/einstieg/deine-website/farben/).
