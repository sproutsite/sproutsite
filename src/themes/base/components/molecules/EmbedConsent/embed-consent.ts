// Shows the stored “Always load” choices of maps and videos and withdraws
// all of them at once. The storage format belongs to ExternalContent.
import {
    consentExpiry,
    storeConsent,
} from '../ExternalContent/consent-storage';

function render(element: HTMLElement) {
    const base = element.dataset.ssEmbedConsentBase ?? '/';
    const date = new Intl.DateTimeFormat(
        element.dataset.ssEmbedConsentLocale ?? 'en',
        { dateStyle: 'long' },
    );
    let stored = 0;
    for (const item of element.querySelectorAll<HTMLElement>(
        '[data-ss-embed-consent-service]',
    )) {
        const expiry = consentExpiry(
            base,
            item.dataset.ssEmbedConsentService ?? '',
        );
        item.hidden = expiry === undefined;
        const until = item.querySelector<HTMLElement>(
            '[data-ss-embed-consent-until]',
        );
        if (expiry === undefined || !until) continue;
        stored += 1;
        until.textContent = (until.dataset.template ?? '{date}').replace(
            '{date}',
            date.format(expiry),
        );
    }
    const list = element.querySelector<HTMLElement>(
        '[data-ss-embed-consent-stored]',
    );
    const empty = element.querySelector<HTMLElement>(
        '[data-ss-embed-consent-empty]',
    );
    if (list) list.hidden = stored === 0;
    if (empty) empty.hidden = stored > 0;
}

function enhance(element: HTMLElement) {
    element.dataset.ssEmbedConsentEnhanced = 'true';
    const script = element.querySelector<HTMLElement>(
        '[data-ss-embed-consent-script]',
    );
    if (script) script.hidden = true;
    render(element);
    const revoke = element.querySelector<HTMLButtonElement>(
        '[data-ss-embed-consent-revoke]',
    );
    const status = element.querySelector<HTMLElement>(
        '[data-ss-embed-consent-status]',
    );
    revoke?.addEventListener('click', () => {
        const base = element.dataset.ssEmbedConsentBase ?? '/';
        for (const item of element.querySelectorAll<HTMLElement>(
            '[data-ss-embed-consent-service]',
        ))
            storeConsent(base, item.dataset.ssEmbedConsentService ?? '', false);
        render(element);
        // The button disappears, so the confirmation takes the focus.
        if (status) {
            status.textContent = status.dataset.message ?? '';
            status.focus();
        }
    });
}

function initialize() {
    for (const element of document.querySelectorAll<HTMLElement>(
        '[data-ss-embed-consent]:not([data-ss-embed-consent-enhanced])',
    ))
        enhance(element);
}

initialize();
document.addEventListener('astro:page-load', initialize);
// Storybook replaces component markup without a full navigation.
new MutationObserver(initialize).observe(document.body, {
    childList: true,
    subtree: true,
});
