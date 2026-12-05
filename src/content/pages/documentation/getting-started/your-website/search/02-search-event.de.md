---
tone: muted
---

## Das Suchereignis in eigenen Skripten nutzen

Die Suchkomponente der Sproutsite-Demo löst `sproutsite:search` auf `window` aus. In `CustomEvent.detail` stehen `query` (der Suchbegriff ohne Leerzeichen am Anfang und Ende) und `resultCount` (die Gesamtzahl der Pagefind-Treffer, auch `0`). Sobald das Suchergebnis vorliegt, meldet die Komponente die Suche bei Enter, beim Öffnen eines Treffers oder nach etwa einer Sekunde ohne weitere Eingabe. Leere, fehlgeschlagene und überholte Suchen sowie wiederholte Aktionen zur selben Eingabe werden übersprungen.

In bestehenden Starter-Websites kann eine ältere Kopie von `src/components/SiteSearch/search.ts` liegen. Falls deine Datei das Ereignis noch nicht auslöst, übernimm die Ereignislogik aus der [Suchkomponente von Sproutsite](https://github.com/sproutsite/sproutsite/blob/main/starters/minimal/common/src/components/SiteSearch/search.ts) in deine lokale Kopie.

Matomo kann den Begriff und die Trefferzahl als interne Suche erfassen. Registriere diesen Listener in `start(signal)` deines Matomo-Adapters, nachdem der Tracker gestartet ist. Bei einem Widerruf bricht Sproutsite `signal` ab und der Browser entfernt den Listener. Die [Website-Einstellungen](/dokumentation/einstieg/deine-website/einstellungen/) erklären, wie du Einwilligung und Adapter einrichtest.

```ts
window.addEventListener(
    'sproutsite:search',
    (event) => {
        if (!(event instanceof CustomEvent)) return;
        const { query, resultCount } = event.detail;
        window._paq?.push(['trackSiteSearch', query, false, resultCount]);
    },
    { signal },
);
```

Baue die Website, öffne die Vorschau und erlaube Statistik. Suche dann nach einem bekannten Begriff und nach einer Zeichenfolge ohne Treffer. Prüfe im Netzwerk-Tab die Anfrage an `matomo.php` auf `search`, `search_count` und die richtige Site-ID. Matomo zeigt die Suchen unter **Verhalten → Interne Suche**. Nach dem Widerruf funktioniert die Suche weiterhin lokal im Browser. [Matomo-Berichte zur internen Suche](https://matomo.org/faq/reports/analyse-site-search-reports/)
