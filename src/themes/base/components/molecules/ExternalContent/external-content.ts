// Loads content from another provider only after the visitor agrees. Without
// JavaScript the placeholder stays, and the provider link below it still works.
// “Always load” is stored per service in localStorage for 180 days; it then
// loads every placeholder of that service, on this page and on later visits.
import { consentExpiry, storeConsent } from './consent-storage';

function base(element: HTMLElement) {
    return element.dataset.ssExternalBase ?? '/';
}

function remembered(element: HTMLElement): boolean {
    return (
        consentExpiry(base(element), element.dataset.ssExternal ?? '') !==
        undefined
    );
}

function remember(element: HTMLElement, allow: boolean) {
    storeConsent(base(element), element.dataset.ssExternal ?? '', allow);
}

function sameService(element: HTMLElement) {
    return [
        ...document.querySelectorAll<HTMLElement>('[data-ss-external]'),
    ].filter(
        (other) =>
            other.dataset.ssExternal === element.dataset.ssExternal &&
            other.dataset.ssExternalBase === element.dataset.ssExternalBase,
    );
}

function load(element: HTMLElement, options: { focus: boolean }) {
    if (element.dataset.ssExternalLoaded) return;
    const frame = element.querySelector<HTMLElement>(
        '[data-ss-external-frame]',
    );
    const {
        ssExternalSrc: src,
        ssExternalTitle: title,
        ssExternalAllow: allow,
    } = element.dataset;
    if (!frame || !src || !title) return;
    const iframe = document.createElement('iframe');
    iframe.className = 'ss-external__iframe';
    // Only the clicked placeholder starts playing; “Always load” never does.
    const url = new URL(src);
    if (options.focus && element.hasAttribute('data-ss-external-autoplay'))
        url.searchParams.set('autoplay', '1');
    iframe.src = url.href;
    iframe.title = title;
    if (allow) iframe.allow = allow;
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.replaceChildren(iframe);
    element.dataset.ssExternalLoaded = 'true';
    if (options.focus) iframe.focus();
}

function showRevoke(element: HTMLElement, visible: boolean) {
    const revoke = element.querySelector<HTMLButtonElement>(
        '[data-ss-external-revoke]',
    );
    if (revoke) revoke.hidden = !visible;
}

function enhance(element: HTMLElement) {
    element.dataset.ssExternalEnhanced = 'true';
    const actions = element.querySelector<HTMLElement>(
        '[data-ss-external-actions]',
    );
    const button = element.querySelector<HTMLButtonElement>(
        '[data-ss-external-load]',
    );
    const always = element.querySelector<HTMLInputElement>(
        '[data-ss-external-always]',
    );
    const revoke = element.querySelector<HTMLButtonElement>(
        '[data-ss-external-revoke]',
    );
    const status = element.querySelector<HTMLElement>(
        '[data-ss-external-status]',
    );
    if (!actions || !button || !always || !revoke || !status) return;

    // The hidden button would drop the focus, so the confirmation takes it.
    revoke.addEventListener('click', () => {
        remember(element, false);
        for (const other of sameService(element)) showRevoke(other, false);
        status.textContent = status.dataset.message ?? '';
        status.focus();
    });
    if (remembered(element)) {
        load(element, { focus: false });
        showRevoke(element, true);
        return;
    }
    actions.hidden = false;
    button.addEventListener('click', () => {
        if (always.checked) {
            remember(element, true);
            for (const other of sameService(element)) {
                load(other, { focus: other === element });
                showRevoke(other, true);
            }
        } else load(element, { focus: true });
    });
}

function initialize() {
    for (const element of document.querySelectorAll<HTMLElement>(
        '[data-ss-external]:not([data-ss-external-enhanced])',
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
