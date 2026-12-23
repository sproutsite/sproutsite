---
tone: muted
---

## Update your contact form

If you already connected a service as described in [Native Forms](/blog/native-forms/), check how it responds. For inline feedback, the browser sends the usual form fields with `Accept: application/json`. The service must return a JSON object and use the HTTP status to indicate success or failure. Without JavaScript, the browser opens the service’s HTML response page.

Set your service address in `src/content/site.yaml`. The example assumes your server already accepts requests at this path.

```yaml
forms:
    contact: /api/contact
```

Add the `response` option in an MDX section on your contact page.

```mdx
import { Form } from 'sproutsite/components';

<Form variant="contact" response="inline" />
```

If your service only returns HTML, leave out `response="inline"`. The browser will open that page after submission.
