---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik mit Einwilligungsabfrage (oft Cookie-Banner genannt) ergänzt du `statisticsConsent` in `createSproutsiteConfig()` in der `astro.config.ts` deiner Website. Das Beispiel bindet Matomo auf einer zweisprachigen Website ein. Bei einer einsprachigen Website genügt ein einzelner Pfad. Gib die Pfade ohne Basispfad und Sprachpräfix an.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    services: [
        {
            id: 'matomo',
            name: 'Matomo',
            provider: 'matomo',
            url: 'https://matomo.example.com/',
            siteId: '1',
        },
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
| `provider`       | `matomo` oder `google-analytics` für einen eingebauten Dienst. Höchstens ein Dienst je Anbieter.                                            |
| `description`    | Optional. Bannertext, der beschreibt, was die Dienste messen, als Text oder `{ en, de }`. Ohne ihn zeigt der Banner seinen Standardtext.    |
| `enabledInBuild` | Optional. `false` schaltet Banner und alle Dienste in Dev und Build aus; die Konfiguration bleibt erhalten.                                 |

Die Felder der einzelnen Anbieter beschreiben die folgenden Abschnitte. Für den Matomo Tag Manager, weitere Matomo-Befehle oder einen anderen Statistikdienst bindest du stattdessen ein [eigenes Skript](/dokumentation/einstieg/deine-website/cookie-banner/eigenes-skript/) ein.

Besucher werden erneut gefragt, wenn du `revision` erhöhst, einen Dienst hinzufügst oder entfernst, `id` oder `name` eines Dienstes änderst oder die GA4-Mess-ID wechselst. Andere Änderungen, etwa an der Matomo-Adresse oder den Matomo-Einstellungen, behalten die gespeicherte Auswahl bei. Erhöhe `revision`, wenn eine Änderung am Umfang oder Zweck der Datenerfassung eine neue Einwilligung erfordert.
