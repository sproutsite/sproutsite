---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik registrierst du jeden Dienst in `createSproutsiteConfig()` in der `astro.config.ts` deiner Website. Das Beispiel ist für eine zweisprachige Website. Bei einer einsprachigen Website genügt ein einzelner Pfad. Gib die Pfade ohne Basispfad und Sprachpräfix an.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Ohne `statisticsConsent` bleibt die Funktion ausgeschaltet. Bei `npm run build` ergänzt Sproutsite auf den gerenderten Seiten die Abfrage und eine Schaltfläche für die Datenschutzeinstellungen. Beschreibe mit `description`, was die eingerichteten Dienste messen. Verwende dafür einen Text oder bei einer zweisprachigen Website `{ en, de }`. Besucher können Statistik erlauben, ablehnen oder ihre Auswahl später ändern. Der Browser speichert beide Entscheidungen für 180 Tage im lokalen Speicher. Eine Änderung der Dienstliste macht die gespeicherte Auswahl ungültig. Erhöhe `revision`, wenn eine Änderung am Umfang oder Zweck der Datenerfassung eine neue Einwilligung erfordert.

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

Speichere das folgende Beispiel als `src/site-scripts/consent/matomo.ts` und registriere es über den Matomo-Eintrag oben. Übernimm aus deinem eigenen Matomo-Snippet die Basis-URL aus `var u` in `matomoUrl` (mit `https://` und abschließendem Schrägstrich), den Wert aus `setSiteId` in `siteId` und die Liste aus `setExcludedQueryParams` in `excludedQueryParams`. Im Beispiel sind das `https://matomo.ixno.de/`, die Site-ID `2` und sieben URL-Parameter.

```ts
import type { StatisticsConsentAdapter } from 'sproutsite';

const matomoUrl = 'https://matomo.ixno.de/';
const siteId = '2';
const excludedQueryParams = [
    'fbclid',
    'gclid',
    'dclid',
    'msclkid',
    'ttclid',
    'mc_cid',
    'mc_eid',
];
const tracker: Window & { _paq?: Array<[string, ...unknown[]]> } = window;
let loading: Promise<void> | undefined;
let pageTracked = false;

function loadMatomo() {
    loading ??= new Promise<void>((resolve, reject) => {
        const queue = (tracker._paq ??= []);
        queue.push(
            ['requireConsent'],
            ['setTrackerUrl', `${matomoUrl}matomo.php`],
            ['setSiteId', siteId],
            ['setExcludedQueryParams', excludedQueryParams],
        );

        const script = document.createElement('script');
        script.async = true;
        script.src = `${matomoUrl}matomo.js`;
        script.addEventListener('load', () => resolve(), { once: true });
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

export default {
    async start(signal) {
        await loadMatomo();
        if (signal.aborted) return;

        tracker._paq?.push(['setConsentGiven']);
        if (!pageTracked) {
            tracker._paq?.push(['trackPageView'], ['enableLinkTracking']);
            pageTracked = true;
        }
    },
    stop() {
        if (!pageTracked) return;
        tracker._paq?.push(
            ['forgetConsentGiven'],
            ['requireConsent'],
            ['deleteCookies'],
        );
        document.cookie =
            'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
    },
} satisfies StatisticsConsentAdapter;
```

Das HTML-Snippet reiht die Messbefehle beim Aufruf der Seite ein. Im Adapter lädt `start(signal)` den Tracker nach Zustimmung. `requireConsent` sperrt die Messung während des Ladens. Nach `setConsentGiven` erfasst `trackPageView` den Seitenaufruf und `enableLinkTracking` aktiviert die Erfassung von Download- und ausgehenden Links. `stop()` widerruft die Einwilligung und löscht die Tracking-Cookies. Sproutsite speichert die Auswahl selbst. [Matomo-Schnittstelle zur Einwilligung](https://developer.matomo.org/guides/tracking-consent)

Entferne ein vorhandenes Matomo-Snippet aus dem Layout oder Tag Manager und ersetze bei einer Migration die bisherige Datei `src/site-scripts/matomo.ts` durch den Adapter. Der Listener für `sproutsite:search` ist eine separate Ergänzung für die [interne Website-Suche](/dokumentation/einstieg/deine-website/suche/).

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

### Dienst in der Sproutsite-Demo auswählen

In der Sproutsite-Demo legst du die Dienstliste als `src/site-scripts/consent/services.json` an. Die Datei bleibt lokal und wird in Git ignoriert. In eigenständigen Websites verwendest du dieselben Einträge direkt unter `statisticsConsent.services` in `astro.config.ts`.

Dieses Beispiel registriert **Matomo** und setzt den Bannertext für beide Sprachen.

```json
{
    "description": {
        "de": "Mit deiner Zustimmung erfasst Matomo, welche Seiten besucht und welche Begriffe gesucht werden. Dafür setzt Matomo Statistik-Cookies.",
        "en": "With your permission, Matomo records which pages you visit and what you search for. Matomo sets analytics cookies for this purpose."
    },
    "services": [
        {
            "id": "matomo",
            "name": "Matomo",
            "entry": "./src/site-scripts/consent/matomo.ts"
        }
    ]
}
```

Mit `description` beschreibst du die in `services` aufgeführten Dienste. Gib einen Text für alle Sprachen oder je einen Text unter `de` und `en` an. Fehlt `description` oder enthält die Datei wie bisher nur die Liste, zeigt der Banner den Standardtext der aktiven Sprache. Die Namen der Dienste erscheinen separat im Banner.

Für **nur Google Analytics 4** ersetze den Matomo-Eintrag durch den GA4-Eintrag aus dem Abschnitt oben. Übernimm dessen Felder als JSON und trage deine Mess-ID unter `measurementId` ein. Für **beide Dienste** kommen beide Einträge in die Liste. Andere Statistikdienste registrierst du mit ihrem Namen und Adapterpfad.

| Wert in `.env`             | Verhalten in Dev und Build                                                       |
| -------------------------- | -------------------------------------------------------------------------------- |
| `STATISTICS_ENABLED=false` | Schaltet Banner und Statistikdienste aus.                                        |
| `STATISTICS_ENABLED=true`  | Schaltet Statistik ein und setzt mindestens einen registrierten Dienst voraus.   |
| Kein Eintrag               | Schaltet Statistik ein, sobald die Dienstliste mindestens einen Eintrag enthält. |

Umgebungsvariablen haben Vorrang vor `.env`. Innerhalb derselben Quelle hat `STATISTICS_ENABLED` Vorrang vor dem bisherigen Namen `SPROUTSITE_STATISTICS_ENABLED`, der für bestehende Setups weiterhin als Fallback funktioniert. Starte nach Änderungen den Dev-Server neu oder führe einen neuen Build aus.

**Umstellung einer bestehenden Demo:** Lege die Dienstliste vor dem nächsten Build auch auf dem Deployment-System an. Übernimm vorhandene Adapter aus `src/site-scripts/consent/` und eine bisherige GA4-Mess-ID in die passenden Einträge. Die früheren Variablen `SPROUTSITE_MATOMO_ENABLED` und `SPROUTSITE_GA4_MEASUREMENT_ID` kannst du danach aus `.env` entfernen. Die Datenschutzerklärung der Demo beschreibt Matomo. Wenn du auf einer veröffentlichten Kopie GA4 einschaltest, ergänze dort die Angaben zu deiner GA4-Einbindung.

### Den Build prüfen

Bei `npm run dev` gilt derselbe Einwilligungsablauf wie im fertigen Build. Nach einer Zustimmung lädt der Browser die eingerichteten Statistikdienste auch lokal. Die Auswahl bleibt beim Neuladen gespeichert. Über **Datenschutzeinstellungen** in der Fußzeile öffnest du die Abfrage erneut.

Mit `enabledInBuild: false` unter `statisticsConsent` schaltest du die Statistik in beiden Modi aus. In der Sproutsite-Demo übernimmt das `STATISTICS_ENABLED=false` in `.env`. Starte den Dev-Server nach einer Änderung neu.

Führe `npm run build` und `npm run preview` aus. Prüfe in einem frischen Browserprofil, dass der Dienst vor einer Auswahl und nach Ablehnung keine Anfragen sendet und keine Tracking-Cookies setzt. Erlaube Statistik und prüfe, ob der Dienst startet. Widerrufe über die Datenschutzeinstellungen und prüfe, ob Anfragen ausbleiben und die Tracking-Cookies entfernt werden. Lade nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen. Die [Anleitung zur Website-Suche](/dokumentation/einstieg/deine-website/suche/) erklärt, wie du Suchanfragen erfassen kannst.
