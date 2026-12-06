---
tone: muted
---

## Den Einwilligungsbanner für Statistik einschalten

Registriere die Statistikdienste in `statisticsConsent` beim bestehenden Aufruf von `createSproutsiteConfig()` in deiner `astro.config.ts`. Die Option ist freiwillig. Sobald du sie einrichtest, steht der Banner in der Entwicklungsansicht und im fertigen Build zur Verfügung. Beim ersten Besuch können Besucher Statistik erlauben oder ablehnen. Über **Datenschutzeinstellungen** in der Fußzeile öffnen sie die Abfrage später erneut.

```ts
statisticsConsent: {
    revision: 1,
    privacyPolicy: { en: '/privacy-policy/', de: '/datenschutz/' },
    description: {
        en: 'Matomo measures page views to help us improve the website.',
        de: 'Matomo erfasst Seitenaufrufe, damit wir die Website verbessern können.',
    },
    services: [
        { id: 'matomo', name: 'Matomo', entry: './src/site-scripts/consent/matomo.ts' },
    ],
},
```

Der Banner zeigt die konfigurierten Dienstnamen an. Die Auswahl gilt gemeinsam für diese Dienste und bleibt 180 Tage im lokalen Speicher des Browsers. Für eine einsprachige Website kannst du den Text und den Link als einzelne Werte angeben. Mit `enabledInBuild: false` bleiben der Banner und seine Dienste in Dev und Build ausgeschaltet. Wenn sich der Umfang der Statistik ändert und eine neue Abfrage nötig ist, kannst du `revision` erhöhen.
