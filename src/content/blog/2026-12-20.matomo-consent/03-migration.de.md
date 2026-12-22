## Vom eigenen Skript wechseln

Im Beitrag [Skripte und Statistik](/blog/scripts-and-analytics/) vom 6. Dezember haben wir noch einen eigenen Matomo-Adapter verwendet. Verschiebe beim Umstieg die Einstellungen aus `statisticsConsent` in den Block `statistics` und entferne die alte Option aus `createSproutsiteConfig()`. Mit beiden Varianten gleichzeitig bricht der Build ab.

Ersetze beim Matomo-Dienst den Verweis auf die Skriptdatei durch `provider`, `url` und `siteId` aus dem Beispiel. Behalte bei unverändertem Messumfang `id`, `name` und `revision` bei, damit Besucher ihre Auswahl behalten. Prüfe vor dem Löschen des Adapters, ob er eigene Ereignisse erfasst, die du weiterhin brauchst.
