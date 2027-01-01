## Ältere Beiträge per Klick einblenden

Auf unserer [Blogübersicht](/blog/) kannst du es ausprobieren. Der erste Klick auf „9 weitere Beiträge anzeigen“ erweitert die Liste auf 18 Artikel. Nach dem zweiten Klick siehst du auch die letzten vier. Der Button verschwindet.

So haben wir die Übersicht in `src/content/site.yaml` eingestellt.

```yaml
blog:
    pagination: off
    loadMore: 9
```

Die Zahl bei `loadMore` bestimmt, wie viele Beiträge beim Öffnen der Seite und bei jedem weiteren Klick erscheinen. Alle Artikelkarten stehen schon im HTML. So können Suchmaschinen den Links folgen, und wer JavaScript deaktiviert hat, sieht sofort die ganze Liste.

Öffnest du einen älteren Beitrag und gehst im Browser zurück, bleiben die zuvor eingeblendeten Karten sichtbar.
