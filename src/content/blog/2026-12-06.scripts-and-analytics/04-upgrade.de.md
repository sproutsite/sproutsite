---
tone: muted
---

## Das solltest du beim Upgrade prüfen

1. **Bestehende Skripte ansehen.** TypeScript-Dateien direkt in `src/site-scripts/` laufen ab 0.6.0 im Browser auf jeder Seite des fertigen Builds. Verschiebe dort abgelegte Server- oder Hilfsskripte bei Bedarf in einen Unterordner oder aus dem Verzeichnis.
2. **Alte Tracking-Einbindungen entfernen.** Ersetze bei der Umstellung das bisherige Snippet im Layout, im Tag Manager oder direkt in `src/site-scripts/`. Prüfe weitere Einbettungen und serverseitig gesetzte Cookies separat und beschreibe die eingerichteten Dienste in deiner Datenschutzerklärung.
3. **Die Auswahl im fertigen Build testen.** Öffne die Vorschau mit einem frischen Browserprofil und prüfe Netzwerk und Cookies. Vor der Auswahl und nach Ablehnung sollen vom Tracker keine Anfragen kommen. Stimme zu und prüfe, ob die Messung startet. Widerrufe über die Fußzeile und prüfe, ob weitere Messungen ausbleiben und die Tracking-Cookies entfernt werden. Lade die Seite nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen.

## Außerdem neu in 0.6.0

Mit `i18n.directoryUrls` kannst du URL-Segmente für Seitengruppen ohne eigene übergeordnete Seite übersetzen. Sprachumschalter und Sitemap verwenden die daraus entstehenden URLs. Ein Hero mit `type: fullscreen` füllt jetzt den verfügbaren sichtbaren Bereich unter dem Header. Wenn ein bestehender Hero kompakt bleiben soll, stelle ihn auf `type: small` um.

[Vollständige Änderungen in Sproutsite 0.6.0](https://github.com/sproutsite/sproutsite/blob/0.6.0/CHANGELOG.md)
