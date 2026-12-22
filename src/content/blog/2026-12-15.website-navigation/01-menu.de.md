## Zwei Kursbereiche unter einem Menüpunkt

Seit 0.7.7 kannst du verwandte Links in einem [Dropdown-Menü](/showcase/navigation/) bündeln. In `src/content/site.yaml` könnte die Navigation der Fotoschule so aussehen.

```yaml
header:
    links:
        - type: menu
          label: Workshops
          links:
              - label: Fotografie
                href: /workshops/fotografie/
              - label: Video
                href: /workshops/video/
breadcrumbs:
    enabled: true
```

Übernimm den Menüeintrag in deine vorhandene Liste unter `header.links` und passe die Pfade an. Der Klick auf „Workshops“ öffnet die Auswahl. Soll auch die Workshop-Übersicht direkt erreichbar sein, ergänze sie als ersten Link im Menü.
