---
tone: default
---

## Den Build prüfen

Bei `npm run dev` gilt derselbe Einwilligungsablauf wie im fertigen Build. Nach einer Zustimmung lädt der Browser die eingerichteten Statistikdienste auch lokal. Die Auswahl bleibt beim Neuladen gespeichert. Über **Datenschutzeinstellungen** in der Fußzeile öffnest du die Abfrage erneut.

Führe `npm run build` und `npm run preview` aus. Prüfe in einem frischen Browserprofil, dass der Dienst vor einer Auswahl und nach Ablehnung keine Anfragen sendet und keine Tracking-Cookies setzt. Erlaube Statistik und prüfe, ob der Dienst startet. Widerrufe über die Datenschutzeinstellungen und prüfe, ob Anfragen ausbleiben und die Tracking-Cookies entfernt werden. Lade nach beiden Entscheidungen neu, um die gespeicherte Auswahl zu prüfen. Die [Anleitung zur Website-Suche](/dokumentation/einstieg/deine-website/suche/) erklärt, wie du Suchanfragen erfassen kannst.
