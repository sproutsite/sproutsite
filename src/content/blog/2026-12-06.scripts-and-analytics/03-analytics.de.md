---
tone: default
---

## Matomo oder Google Analytics 4 anbinden

Für Matomo legst du einen Adapter unter `src/site-scripts/consent/matomo.ts` an. Der registrierte Adapter exportiert ein Standardobjekt mit `start(signal)` und `stop()`. In `start` lädst du den Tracker nach Zustimmung und richtest die gewünschte Messung ein. In `stop` beendest du sie und entfernst die Tracking-Cookies des Dienstes. Die Anleitung zeigt, wie du das Matomo-Snippet in diesen Adapter überführst. Sie enthält auch ein Beispiel für interne Suchen, etwa um Suchbegriffe ohne Treffer zu erkennen.

Für Google Analytics 4 kannst du den eingebauten Adapter verwenden. Füge dafür den folgenden Eintrag zu `statisticsConsent.services` hinzu und ersetze die Beispiel-ID durch die Mess-ID deines GA4-Web-Datenstreams.

```ts
{
    id: 'google-analytics',
    name: 'Google Analytics 4',
    provider: 'google-analytics',
    measurementId: 'G-XXXXXXXXXX',
}
```

[Matomo-Adapter und GA4-Konfiguration](/dokumentation/einstieg/deine-website/einstellungen/#03-statistics-consent-de-einwilligung-vor-dem-laden-von-statistikdiensten-einholen)
