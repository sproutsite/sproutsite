## Did the email arrive?

On the [Sproutsite contact page](/contact/), a form service receives the message at `/_forms/contact`. It forwards the message to the Sproutsite API using a server-side key. The API sends the email over SMTP using the recipient address and credentials configured there.

Test [your own contact form](/documentation/getting-started/your-website/forms/) with a unique phrase in the message. Check the confirmation in the browser, then search the recipient’s inbox for that phrase. This verifies the last step that the green message alone can’t confirm.
