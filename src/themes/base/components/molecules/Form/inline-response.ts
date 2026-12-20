const messages = {
    en: {
        pending: 'Submitting…',
        contact: 'Message submitted.',
        testContact: 'Test message checked. No email was sent.',
        image: 'Image checked.',
        store: 'Value saved. Copy the ID to retrieve it.',
        lookup: 'Value retrieved.',
        invalid: 'Check the fields and try again.',
        missing: 'The test value was not found or has expired.',
        tooLarge: 'The submission is too large.',
        rateLimit: 'Too many requests. Wait a moment and try again.',
        error: 'The submission could not be confirmed. Try again later.',
        mimeType: 'Format',
        sizeBytes: 'Size in bytes',
        width: 'Width in pixels',
        height: 'Height in pixels',
        id: 'ID',
        value: 'Value',
    },
    de: {
        pending: 'Wird gesendet …',
        contact: 'Nachricht gesendet.',
        testContact: 'Testnachricht geprüft. Es wurde keine E-Mail verschickt.',
        image: 'Bild geprüft.',
        store: 'Wert gespeichert. Kopiere die ID, um ihn abzurufen.',
        lookup: 'Wert abgerufen.',
        invalid: 'Prüfe deine Eingaben und versuche es erneut.',
        missing: 'Der Testwert wurde nicht gefunden oder ist abgelaufen.',
        tooLarge: 'Die Anfrage ist zu groß.',
        rateLimit: 'Zu viele Anfragen. Warte kurz und versuche es erneut.',
        error: 'Das Absenden konnte nicht bestätigt werden. Versuche es später erneut.',
        mimeType: 'Format',
        sizeBytes: 'Größe in Bytes',
        width: 'Breite in Pixeln',
        height: 'Höhe in Pixeln',
        id: 'ID',
        value: 'Wert',
    },
};

const details = {
    image: ['mimeType', 'sizeBytes', 'width', 'height'],
    store: ['id'],
    lookup: ['value'],
    contact: [],
} as const;

const alertClasses = {
    pending: ['alert-info', 'alert-soft'],
    success: ['alert-success'],
    error: ['alert-error'],
} as const;
const feedbackClasses = Object.values(alertClasses).flat();

document.addEventListener('submit', async (event) => {
    const form = event.target;
    if (
        !(form instanceof HTMLFormElement) ||
        !form.hasAttribute('data-inline-form')
    )
        return;
    const variant = form.dataset.inlineForm;
    const feedback = form.querySelector<HTMLElement>('[data-form-feedback]');
    const feedbackContent = feedback?.querySelector('.ss-alert__content');
    const button = form.querySelector<HTMLButtonElement>(
        'button[type="submit"]',
    );
    if (
        !feedback ||
        !feedbackContent ||
        !button ||
        !variant ||
        !Object.hasOwn(details, variant)
    )
        return;
    event.preventDefault();
    if (button.disabled) return;

    const fields = new FormData(form);
    const copy = fields.get('locale') === 'de' ? messages.de : messages.en;
    const body =
        form.enctype === 'multipart/form-data' ? fields : new URLSearchParams();
    if (body instanceof URLSearchParams) {
        for (const [name, value] of fields) {
            if (typeof value === 'string') body.append(name, value);
        }
    }

    const showFeedback = (
        state: keyof typeof alertClasses,
        message: string,
        detailList?: HTMLDListElement,
    ) => {
        feedback.classList.remove(...feedbackClasses);
        feedback.classList.add(...alertClasses[state]);
        feedback.dataset.state = state;
        feedbackContent.replaceChildren(
            message,
            ...(detailList?.childElementCount ? [detailList] : []),
        );
    };

    showFeedback('pending', copy.pending);
    button.disabled = true;

    try {
        const result = await fetch(form.action, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body,
            redirect: 'error',
            signal: AbortSignal.timeout(30000),
        });
        if (!result.ok) {
            const text =
                {
                    400: copy.invalid,
                    404: variant === 'lookup' ? copy.missing : copy.error,
                    413: copy.tooLarge,
                    422: copy.invalid,
                    429: copy.rateLimit,
                }[result.status] ?? copy.error;
            showFeedback('error', text);
            return;
        }
        if (!result.headers.get('content-type')?.startsWith('application/json'))
            throw new Error(copy.error);

        const payload: unknown = await result.json().catch(() => null);
        if (!payload || typeof payload !== 'object' || Array.isArray(payload))
            throw new Error(copy.error);

        const kind = variant as keyof typeof details;
        const data = payload as Record<string, unknown>;
        const list = document.createElement('dl');
        for (const field of details[kind]) {
            const value = data[field];
            if (typeof value !== 'string' && typeof value !== 'number')
                throw new Error(copy.error);
            const term = document.createElement('dt');
            const description = document.createElement('dd');
            term.textContent = copy[field];
            description.textContent = String(value);
            list.append(term, description);
        }

        showFeedback(
            'success',
            kind === 'contact' && form.hasAttribute('data-test-form')
                ? copy.testContact
                : copy[kind],
            list,
        );
        // A sent message is done; clear it so it is not sent twice by accident.
        // Other variants keep their input because the result refers to it.
        if (kind === 'contact') form.reset();
    } catch {
        showFeedback('error', copy.error);
    } finally {
        button.disabled = false;
    }
});
