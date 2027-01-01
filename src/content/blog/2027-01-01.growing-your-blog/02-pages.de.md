---
tone: muted
---

## Wann sich eigene Seiten lohnen

Bei mehreren Hundert Beiträgen wird auch das HTML der Übersicht entsprechend groß. Mit `pagination` kannst du die Liste aufteilen. So enthält jede Seite nur die Karten, die sie anzeigt.

```yaml
blog:
    pagination: 9
    loadMore: off
```

Für unsere 22 Beiträge ergäbe das drei Seiten mit neun, neun und vier Artikeln. Die erste Seite behält die Adresse `/de/blog/`. Über die Seitenzahlen gelangst du direkt zu `/de/blog/2/` oder `/de/blog/3/`. Jede Seite hat eine eigene kanonische URL und steht in der Sitemap. Der RSS-Feed enthält weiterhin alle Beiträge.
