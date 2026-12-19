---
tone: default
---

## Einwilligung vor dem Laden von Statistikdiensten einholen

Für eine optionale Besucherstatistik mit Einwilligungsabfrage (oft Cookie-Banner genannt) ergänzt du in `src/content/site.yaml` einen Block `statistics`. Das Beispiel bindet Matomo ein:

```yaml
statistics:
    privacyPolicy: /datenschutz/
    services:
        - id: matomo
          name: Matomo
          provider: matomo
          url: https://matomo.example.com/
          siteId: '1'
```

Mit diesem Block ergänzen `npm run dev` und `npm run build` auf jeder Seite die Abfrage und in der Fußzeile die Schaltfläche **Datenschutzeinstellungen**. Besucher können Statistik erlauben, ablehnen oder ihre Auswahl später ändern. Der Browser speichert beide Entscheidungen für 180 Tage im lokalen Speicher. Ohne den Block lädt deine Website keine Statistik. Passt ein Wert nicht zu dieser Tabelle, bricht der Build mit einer Fehlermeldung ab.

| Feld            | Erlaubte Werte                                                                                                                                                                                              |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `privacyPolicy` | Pflicht. Pfad deiner Datenschutzerklärung ohne Sprachpräfix, beginnend und endend mit `/`.                                                                                                                  |
| `services`      | Pflicht. Mindestens ein Dienst.                                                                                                                                                                             |
| `id`            | Pflicht für jeden Dienst. Kleinbuchstaben und Ziffern, getrennt durch einzelne Bindestriche, zum Beispiel `matomo`. In der Liste eindeutig.                                                                 |
| `name`          | Pflicht für jeden Dienst. Der Name, den der Banner anzeigt.                                                                                                                                                 |
| `provider`      | `matomo` oder `google-analytics` für einen eingebauten Dienst, je höchstens einmal. Ohne Angabe lädt Sproutsite dein [eigenes Skript](/dokumentation/einstieg/deine-website/cookie-banner/eigenes-skript/). |
| `description`   | Optional. Bannertext, der beschreibt, was die Dienste messen. Ohne ihn zeigt der Banner seinen Standardtext.                                                                                                |
| `revision`      | Optional. Eine positive ganze Zahl, standardmäßig `1`. Erhöhe sie, wenn eine Änderung am Umfang oder Zweck der Erfassung eine neue Einwilligung erfordert.                                                  |
| `enabled`       | Optional. `false` schaltet Banner und alle Dienste aus; die Konfiguration bleibt erhalten.                                                                                                                  |

Auf einer zweisprachigen Website setzt du `privacyPolicy` und `description` für die zweite Sprache in deren Datei, zum Beispiel `site.en.yaml`. `services`, `revision` und `enabled` gelten für alle Sprachen und stehen nur in `site.yaml`.

Besucher werden erneut gefragt, wenn du `revision` erhöhst, einen Dienst hinzufügst oder entfernst, `id` oder `name` eines Dienstes änderst oder die GA4-Mess-ID wechselst. Andere Änderungen, etwa an der Matomo-Adresse, behalten die gespeicherte Auswahl bei.
