---
tone: muted
---

## Das Suchereignis in eigenen Skripten nutzen

Die Suchkomponente der Sproutsite-Demo löst `sproutsite:search` auf `window` aus. In `CustomEvent.detail` stehen `query` (der Suchbegriff ohne Leerzeichen am Anfang und Ende) und `resultCount` (die Gesamtzahl der Pagefind-Treffer, auch `0`). Sobald das Suchergebnis vorliegt, meldet die Komponente die Suche bei Enter, beim Öffnen eines Treffers oder nach etwa einer Sekunde ohne weitere Eingabe. Leere, fehlgeschlagene und überholte Suchen sowie wiederholte Aktionen zur selben Eingabe werden übersprungen.

In bestehenden Starter-Websites kann eine ältere Kopie von `src/components/SiteSearch/search.ts` liegen. Falls deine Datei das Ereignis noch nicht auslöst, übernimm die Ereignislogik aus der [Suchkomponente von Sproutsite](https://github.com/sproutsite/sproutsite/blob/main/starters/website/common/src/components/SiteSearch/search.ts) in deine lokale Kopie.

Matomo kann den Begriff und die Trefferzahl als interne Suche erfassen. Der [eingebaute Matomo-Eintrag](/dokumentation/einstieg/deine-website/cookie-banner/#matomo-matomo-einschalten) und der [Beispiel-Adapter](/dokumentation/einstieg/deine-website/cookie-banner/eigenes-skript/#matomo-snippet-das-matomo-html-snippet-umwandeln) erfassen sie bereits. Prüfe in einem eigenen Adapter die Ereignisdaten, bevor du sie weitergibst, und registriere den Listener in `start(signal)`, nachdem der Tracker gestartet ist. Bei einem Widerruf bricht Sproutsite `signal` ab und der Browser entfernt den Listener. Der Adapter deklariert `window._paq` global; ohne diese Deklaration meldet TypeScript `window._paq` als unbekannt.

```ts
function trackSearch(event: Event) {
    if (!(event instanceof CustomEvent)) return;
    const detail: unknown = event.detail;
    if (
        typeof detail !== 'object' ||
        detail === null ||
        !('query' in detail) ||
        typeof detail.query !== 'string' ||
        !('resultCount' in detail) ||
        typeof detail.resultCount !== 'number'
    )
        return;

    window._paq?.push([
        'trackSiteSearch',
        detail.query,
        false,
        detail.resultCount,
    ]);
}

// In start(signal), after the tracker has started:
window.addEventListener('sproutsite:search', trackSearch, { signal });
```

Baue die Website, öffne die Vorschau und erlaube Statistik. Suche dann nach einem bekannten Begriff und nach einer Zeichenfolge ohne Treffer. Prüfe im Netzwerk-Tab die Anfrage an `matomo.php` auf `search`, `search_count` und die richtige Site-ID. Matomo zeigt die Suchen unter **Verhalten → Interne Suche**. Nach dem Widerruf funktioniert die Suche weiterhin lokal im Browser. [Matomo-Berichte zur internen Suche](https://matomo.org/faq/reports/analyse-site-search-reports/)
