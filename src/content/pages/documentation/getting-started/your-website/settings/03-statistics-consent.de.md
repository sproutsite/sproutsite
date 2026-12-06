---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik mit Einwilligungsabfrage (oft Cookie-Banner genannt) registrierst du jeden Dienst in `createSproutsiteConfig()` in der `astro.config.ts` deiner Website. Das Beispiel ist für eine zweisprachige Website. Bei einer einsprachigen Website genügt ein einzelner Pfad. Gib die Pfade ohne Basispfad und Sprachpräfix an.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Ohne `statisticsConsent` bleibt die Funktion ausgeschaltet. Mit der Option ergänzen `npm run dev` und `npm run build` auf jeder Seite die Abfrage und in der Fußzeile die Schaltfläche **Datenschutzeinstellungen**. Besucher können Statistik erlauben, ablehnen oder ihre Auswahl später ändern. Der Browser speichert beide Entscheidungen für 180 Tage im lokalen Speicher. Passt ein Wert nicht zu dieser Tabelle, bricht der Build mit einer Fehlermeldung ab.

| Option           | Erlaubte Werte                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `revision`       | Pflicht. Eine positive ganze Zahl, zum Beispiel `1`.                                                                                        |
| `privacyPolicy`  | Pflicht. Ein Pfad, der mit `/` beginnt und endet und Kleinbuchstaben, Ziffern und Bindestriche enthält, oder `{ en, de }`.                  |
| `services`       | Pflicht. Mindestens ein Dienst-Eintrag.                                                                                                     |
| `id`             | Pflicht für jeden Dienst. Kleinbuchstaben und Ziffern, getrennt durch einzelne Bindestriche, zum Beispiel `matomo`. In der Liste eindeutig. |
| `name`           | Pflicht für jeden Dienst. Der Name, den der Banner anzeigt.                                                                                 |
| `entry`          | Bei eigenen Adaptern. Pfad einer `.ts`-Datei in `src/site-scripts/consent/`, beginnend mit `./`. Jede Datei nur einmal.                     |
| `provider`       | Bei Google Analytics 4: `google-analytics`. Höchstens ein solcher Dienst pro Website.                                                       |
| `measurementId`  | Bei Google Analytics 4: die Mess-ID, beginnend mit `G-`.                                                                                    |
| `description`    | Optional. Bannertext, der beschreibt, was die Dienste messen, als Text oder `{ en, de }`. Ohne ihn zeigt der Banner seinen Standardtext.    |
| `enabledInBuild` | Optional. `false` schaltet Banner und alle Dienste in Dev und Build aus; die Konfiguration bleibt erhalten.                                 |

Besucher werden erneut gefragt, wenn du `revision` erhöhst, einen Dienst hinzufügst oder entfernst, `id` oder `name` eines Dienstes änderst oder die GA4-Mess-ID wechselst. Änderungen am Code eines Adapters behalten die gespeicherte Auswahl bei. Erhöhe `revision`, wenn eine Änderung am Umfang oder Zweck der Datenerfassung eine neue Einwilligung erfordert.

### Einen Dienst anbinden

Lege den TypeScript-Adapter unter `src/site-scripts/consent/` ab und registriere ihn in `statisticsConsent.services`. Beim Build werden nur die `.ts`-Dateien direkt in `src/site-scripts/` automatisch als Seitenskripte eingebunden. Für die Dateien im Unterordner `consent/` übernimmt die Einwilligungsverwaltung das Laden. Andere Tags, Einbettungen oder vom Server gesetzte Cookies musst du separat anbinden, wenn sie eine Einwilligung brauchen.

Der Adapter exportiert ein Standardobjekt mit `start(signal)` und `stop()`. Initialisiere den Dienst und registriere seine Listener in `start`. Prüfe das Abbruchsignal nach jedem asynchronen Ladevorgang und gib es an Browser-Listener weiter. Verwende in `stop` die Schnittstelle des Anbieters, um weitere Messungen zu beenden und seine Tracking-Cookies zu entfernen. Sproutsite lädt den Adapter erst nach Zustimmung und bricht sein Signal bei einem Widerruf ab. Halte in der Datenschutzerklärung fest, welche Dienste welche Daten erfassen.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

export default {
    start(signal) {
        // Dienst hier laden und seine Listener mit { signal } registrieren.
    },
    stop() {
        // Messungen beenden und die Tracking-Cookies des Dienstes entfernen.
    },
} satisfies StatisticsConsentAdapter;
```

Für andere Statistikdienste gilt dieselbe Adapter-Schnittstelle. Wie du den Dienst startest, stoppst und seine Cookies löschst, richtet sich nach dem jeweiligen Anbieter. Die Adapter liegen in deinem Website-Projekt.

### Das Matomo-HTML-Snippet umwandeln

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

Das Snippet beginnt mit der Messung, sobald die Seite lädt. Damit Matomo auf die Einwilligung wartet, speichere den folgenden Adapter als `src/site-scripts/consent/matomo.ts` und registriere ihn über den Matomo-Eintrag oben. Übertrage dann die Werte aus deinem Snippet:

- **Adresse:** Übernimm den Wert von `var u` in `matomoUrl`, mit `https://` und abschließendem Schrägstrich.
- **Site-ID:** Übernimm den Wert aus `setSiteId` in `siteId`.
- **Weitere Einstellungen:** Übernimm jede weitere `_paq.push([…])`-Zeile, zum Beispiel `setDomains`, `setCookieDomain` oder `setExcludedQueryParams`, als Array in `queue.push(…)` in `loadMatomo()`. `requireConsent` bleibt an erster Stelle. Das Beispiel schließt sieben übliche Kampagnenparameter aus; lösche die Zeile, wenn du sie nicht brauchst.
- **Weglassen:** `trackPageView` und `enableLinkTracking` sendet der Adapter erst nach der Zustimmung in `start`. Auch den Teil, der `matomo.js` lädt (from `var d = document`), ersetzt der Adapter.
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
        // Sproutsite already stores the visitor's choice.
        document.cookie =
            'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
    },
} satisfies StatisticsConsentAdapter;
```

Im Adapter lädt `start(signal)` den Tracker nach Zustimmung. `requireConsent` sperrt die Messung während des Ladens. Nach `setConsentGiven` erfasst `trackPageView` den Seitenaufruf und `enableLinkTracking` aktiviert die Erfassung von Download- und ausgehenden Links. `trackSearch` meldet Suchen aus der [Website-Suche](/dokumentation/einstieg/deine-website/suche/) als interne Suche an Matomo; ohne Suchkomponente bleibt der Listener ungenutzt. `stop()` widerruft die Einwilligung und löscht die Tracking-Cookies. Sproutsite speichert die Auswahl selbst. [Matomo-Schnittstelle zur Einwilligung](https://developer.matomo.org/guides/tracking-consent)

Entferne das Matomo-Snippet aus dem Layout oder Tag Manager, damit Matomo nicht doppelt lädt. Ersetze bei einer Migration die bisherige Datei `src/site-scripts/matomo.ts` durch den Adapter. Der Adapter deckt den Matomo-Tracking-Code ab; ein Container des Matomo Tag Managers (`_mtm`) braucht einen eigenen Adapter.

### Google Analytics 4 einschalten

Füge diesen Eintrag in `statisticsConsent.services` ein und ersetze den Platzhalter durch die Mess-ID deines GA4-Web-Datenstreams. Verwende den Eintrag allein für Google Analytics 4 oder zusätzlich zum Matomo-Eintrag. Der Banner zeigt alle konfigurierten Dienstnamen an und die Entscheidung gilt gemeinsam für diese Dienste.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    provider: 'google-analytics',
    measurementId: 'G-XXXXXXXXXX',
}
```

Sproutsite unterstützt einen eingebauten GA4-Eintrag pro Website. Der Adapter lädt das Google-Tag im Basic Consent Mode erst nach Zustimmung. Er erlaubt dann den Statistik-Speicher und lässt die Werbeeinwilligungen deaktiviert. Bei Widerruf deaktiviert er die Messung und entfernt die von ihm gesetzten GA4-Cookies. Ändert sich die Mess-ID, fragt der Banner erneut nach. Entferne separate GA4-Tags für diese Mess-ID aus dem Layout oder Tag Manager. [Google Consent Mode](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=en) · [Google Analytics deaktivieren](https://developers.google.com/tag-platform/security/guides/privacy#turn_off_google_analytics)

Beschreibe Google Analytics in der Datenschutzerklärung deiner Website. Wenn dein Server eine Content Security Policy (CSP) setzt, erlaube die Google-Domains, die deine Einbindung benötigt. [CSP-Anleitung von Google](https://developers.google.com/tag-platform/security/guides/csp#google_analytics)

### Den Build prüfen

Bei `npm run dev` gilt derselbe Einwilligungsablauf wie im fertigen Build. Nach einer Zustimmung lädt der Browser die eingerichteten Statistikdienste auch lokal. Die Auswahl bleibt beim Neuladen gespeichert. Über **Datenschutzeinstellungen** in der Fußzeile öffnest du die Abfrage erneut.

Führe `npm run build` und `npm run preview` aus. Prüfe in einem frischen Browserprofil, dass der Dienst vor einer Auswahl und nach Ablehnung keine Anfragen sendet und keine Tracking-Cookies setzt. Erlaube Statistik und prüfe, ob der Dienst startet. Widerrufe über die Datenschutzeinstellungen und prüfe, ob Anfragen ausbleiben und die Tracking-Cookies entfernt werden. Lade nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen. Die [Anleitung zur Website-Suche](/dokumentation/einstieg/deine-website/suche/) erklärt, wie du Suchanfragen erfassen kannst.
