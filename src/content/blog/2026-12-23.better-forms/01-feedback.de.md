## Was nach dem Klick passiert

Mit `response="inline"` erscheint unter dem Formular zunächst „Wird gesendet …“. Solange die Anfrage läuft, bleibt der Senden-Button deaktiviert.

- **Erfolg.** Eine grüne Meldung bestätigt die Anfrage. Seit Sproutsite 0.8.6 leert sich das Kontaktformular danach automatisch. Ein weiterer Klick schickt dieselbe Nachricht also nicht noch einmal ab.
- **Fehler.** Eine rote Meldung erscheint. Name, E-Mail-Adresse und Nachricht bleiben im Formular stehen. Auch eine längere Anfrage muss die Besucherin nicht neu schreiben.

Probiere es mit Beispieldaten im [Formular-Showcase](/showcase/formulare/) aus. Der Testdienst prüft die Angaben und verwirft sie anschließend. Er versendet keine E-Mail.
