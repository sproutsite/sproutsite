---
tone: muted
---

## Dein Kontaktformular umstellen

Wenn du wie im Beitrag über [native Formulare](/blog/native-forms/) bereits einen Formulardienst angebunden hast, prüfe zuerst, wie er antwortet. Für die direkte Rückmeldung sendet der Browser die üblichen Formularfelder mit `Accept: application/json`. Der Dienst muss ein JSON-Objekt zurückgeben und über den HTTP-Status Erfolg oder Fehler melden. Ohne JavaScript öffnet der Browser die HTML-Antwortseite des Dienstes.

Trage in `src/content/site.yaml` die Adresse deines Dienstes ein. Der Beispielpfad setzt voraus, dass dein Server dort bereits Anfragen entgegennimmt.

```yaml
forms:
    contact: /api/contact
```

Ergänze in einer MDX-Section deiner Kontaktseite die Option `response`.

```mdx
import { Form } from 'sproutsite/components';

<Form variant="contact" response="inline" />
```

Liefert dein Dienst ausschließlich eine HTML-Seite, lass `response="inline"` weg. Dann öffnet der Browser nach dem Absenden diese Seite.
