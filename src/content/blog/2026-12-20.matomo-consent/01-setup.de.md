## Matomo in den Website-Einstellungen eintragen

Ergänze in `src/content/site.yaml` den folgenden Block. Ersetze die Beispieladresse und die Website-ID und passe den Pfad zur Datenschutzerklärung an.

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

Wenn nur die veröffentlichte Website Statistik erfassen soll, kannst du den Block stattdessen in `src/content/site.local.yaml` auf dem Build-Server hinterlegen. Nimm die Datei in `.gitignore` auf. Damit bleiben die Einstellungen aus dem Repository heraus. Die Matomo-Adresse und die ID sind im Browser weiterhin sichtbar.
