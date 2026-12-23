## What happens after a click

With `response="inline"`, visitors see “Submitting…” below the form. The send button stays disabled while the request is in progress.

- **Success.** A green message confirms the submission. As of Sproutsite 0.8.6, the contact form then clears automatically, so another click won’t send the same message twice.
- **Error.** A red message appears. The name, email address, and message stay in the form, saving visitors the trouble of rewriting a long inquiry.

Try it with sample data in the [forms showcase](/showcase/forms/). The test service checks the submission and discards it without sending an email.
