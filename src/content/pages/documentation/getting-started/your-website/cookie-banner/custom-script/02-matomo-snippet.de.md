---
tone: muted
---

## Das Matomo-HTML-Snippet umwandeln

Matomo zeigt deinen Tracking-Code unter **Administration → Websites → Tracking-Code**. Ein Standard-Snippet sieht so aus:

```html
<!-- Matomo -->
<script>
    var _paq = (window._paq = window._paq || []);
    _paq.push(['trackPageView']);
    _paq.push(['enableLinkTracking']);
    (function () {
        var u = 'https://matomo.example.com/';
        _paq.push(['setTrackerUrl', u + 'matomo.php']);
        _paq.push(['setSiteId', '1']);
        var d = document,
            g = d.createElement('script'),
            s = d.getElementsByTagName('script')[0];
        g.async = true;
        g.src = u + 'matomo.js';
        s.parentNode.insertBefore(g, s);
    })();
</script>
<!-- End Matomo Code -->
```

Das Snippet beginnt mit der Messung, sobald die Seite lädt. Damit Matomo auf die Einwilligung wartet, speichere den folgenden Adapter als `src/site-scripts/consent/matomo.ts` und registriere ihn wie oben gezeigt in der `site.yaml`. Übertrage dann die Werte aus deinem Snippet:

- **Adresse:** Übernimm den Wert von `var u` in `matomoUrl`, mit `https://` und abschließendem Schrägstrich.
- **Site-ID:** Übernimm den Wert aus `setSiteId` in `siteId`.
- **Weitere Einstellungen:** Übernimm jede weitere `_paq.push([…])`-Zeile, zum Beispiel `setDomains`, `setCookieDomain` oder `setExcludedQueryParams`, als Array in `queue.push(…)` in `loadMatomo()`. `requireConsent` bleibt an erster Stelle. Das Beispiel schließt sieben übliche Kampagnenparameter aus; lösche die Zeile, wenn du sie nicht brauchst.
- **Weglassen:** `trackPageView` und `enableLinkTracking` sendet der Adapter erst nach der Zustimmung in `start`. Auch den Teil, der `matomo.js` lädt (ab `var d = document`), ersetzt der Adapter.
- **Abweichende Skriptadresse:** Beginnt `g.src` in deinem Snippet nicht mit dem Wert von `var u`, wie bei manchen Matomo-Cloud-Einbindungen über `cdn.matomo.cloud`, verwende diese Adresse für `script.src`.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

declare global {
    interface Window {
        _paq?: Array<[method: string, ...args: unknown[]]>;
    }
}

// Werte aus deinem Matomo-Snippet.
const matomoUrl = 'https://matomo.example.com/';
const siteId = '1';
const excludedQueryParams = [
    'fbclid',
    'gclid',
    'dclid',
    'msclkid',
    'ttclid',
    'mc_cid',
    'mc_eid',
];

let loading: Promise<void> | undefined;
let loaded = false;
let pageTracked = false;

function loadMatomo() {
    loading ??= new Promise<void>((resolve, reject) => {
        const queue = (window._paq ??= []);
        queue.push(
            ['requireConsent'],
            ['setTrackerUrl', `${matomoUrl}matomo.php`],
            ['setSiteId', siteId],
            ['setExcludedQueryParams', excludedQueryParams],
            // Weitere Befehle aus deinem Snippet hier ergänzen.
        );
        const script = document.createElement('script');
        script.async = true;
        script.src = `${matomoUrl}matomo.js`;
        script.addEventListener(
            'load',
            () => {
                loaded = true;
                resolve();
            },
            { once: true },
        );
        script.addEventListener(
            'error',
            () => {
                script.remove();
                loading = undefined;
                reject(new Error('Could not load matomo.js.'));
            },
            { once: true },
        );
        document.head.append(script);
    });
    return loading;
}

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

export default {
    async start(signal) {
        await loadMatomo();
        if (signal.aborted) return;
        window._paq?.push(['setConsentGiven']);
        if (!pageTracked) {
            pageTracked = true;
            window._paq?.push(['trackPageView']);
            window._paq?.push(['enableLinkTracking']);
        }
        window.addEventListener('sproutsite:search', trackSearch, { signal });
    },
    stop() {
        if (!loaded) return;
        window._paq?.push(['forgetConsentGiven']);
        window._paq?.push(['requireConsent']);
        window._paq?.push(['deleteCookies']);
        // Sproutsite speichert die Auswahl bereits selbst.
        document.cookie =
            'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
    },
} satisfies StatisticsConsentAdapter;
```

Im Adapter lädt `start(signal)` den Tracker nach Zustimmung. `requireConsent` sperrt die Messung während des Ladens. Nach `setConsentGiven` erfasst `trackPageView` den Seitenaufruf und `enableLinkTracking` aktiviert die Erfassung von Download- und ausgehenden Links. `trackSearch` meldet Suchen aus der [Website-Suche](/dokumentation/einstieg/deine-website/suche/) als interne Suche an Matomo; ohne Suchkomponente bleibt der Listener ungenutzt. `stop()` widerruft die Einwilligung und löscht die Tracking-Cookies. Sproutsite speichert die Auswahl selbst. [Matomo-Schnittstelle zur Einwilligung](https://developer.matomo.org/guides/tracking-consent)

Entferne das Matomo-Snippet aus dem Layout oder Tag Manager, damit Matomo nicht doppelt lädt. Ersetze bei einer Migration die bisherige Datei `src/site-scripts/matomo.ts` durch den Adapter oder den eingebauten Eintrag. Der Adapter deckt den Matomo-Tracking-Code ab; ein Container des Matomo Tag Managers (`_mtm`) braucht einen eigenen Adapter.
