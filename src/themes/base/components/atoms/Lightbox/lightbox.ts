import PhotoSwipeLightbox from 'photoswipe/lightbox';

interface Labels {
    close: string;
    zoom: string;
    previous: string;
    next: string;
    error: string;
}

const phoneWidth = 768;

function labelsOf(group: HTMLElement): Labels {
    const item = group.matches('[data-ss-lightbox-item]')
        ? group
        : group.querySelector<HTMLElement>('[data-ss-lightbox-item]');
    return JSON.parse(item?.dataset.labels ?? '{}') as Labels;
}

function enhance(group: HTMLElement) {
    const labels = labelsOf(group);
    const isGallery = group.hasAttribute('data-ss-lightbox-gallery');
    const lightbox = new PhotoSwipeLightbox({
        gallery: group,
        // A single image is its own group; a gallery opens all of its items.
        ...(isGallery ? { children: '[data-ss-lightbox-item]' } : {}),
        // The core loads only when a visitor opens the first image.
        pswpModule: () => import('photoswipe'),
        // Edge to edge on phones, so the image is never smaller than its preview.
        paddingFn: (viewport) =>
            viewport.x < phoneWidth
                ? { top: 0, bottom: 0, left: 0, right: 0 }
                : { top: 40, bottom: 64, left: 24, right: 24 },
        // Opaque on phones, where the page behind would compete with the picture.
        bgOpacity: window.innerWidth < phoneWidth ? 1 : 0.94,
        // Fit first; a click or double-tap zooms to the original pixels.
        initialZoomLevel: 'fit',
        secondaryZoomLevel: (zoomLevel) => Math.max(1, zoomLevel.fit * 2),
        maxZoomLevel: (zoomLevel) => Math.max(2, zoomLevel.fit * 4),
        showHideAnimationType: window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches
            ? 'none'
            : 'zoom',
        closeTitle: labels.close,
        zoomTitle: labels.zoom,
        arrowPrevTitle: labels.previous,
        arrowNextTitle: labels.next,
        errorMsg: labels.error,
    });

    lightbox.on('uiRegister', () => {
        lightbox.pswp?.ui?.registerElement({
            name: 'ss-caption',
            className: 'ss-lightbox-caption',
            order: 9,
            isButton: false,
            appendTo: 'root',
            onInit: (element, pswp) => {
                element.setAttribute('aria-live', 'polite');
                pswp.on('change', () => {
                    element.textContent =
                        pswp.currSlide?.data.element?.dataset.caption ?? '';
                });
            },
        });
    });
    closeOnBack(lightbox);
    lightbox.init();
    group.dataset.ssLightboxEnhanced = 'true';
}

/**
 * The back button or gesture closes an open picture instead of leaving the page.
 * Opening adds a history entry for the same address; closing it any other way
 * removes that entry again, so the next back step still leaves the page.
 */
function closeOnBack(lightbox: PhotoSwipeLightbox) {
    let entryAdded = false;
    let ownBackStep = false;
    // Capture runs before Astro's router, which must not treat these steps as navigations.
    window.addEventListener(
        'popstate',
        (event) => {
            if (ownBackStep) {
                ownBackStep = false;
                event.stopImmediatePropagation();
            } else if (entryAdded) {
                entryAdded = false;
                event.stopImmediatePropagation();
                const pswp = lightbox.pswp;
                // PhotoSwipe ignores close() while the opening animation runs.
                if (pswp?.opener.isOpening)
                    pswp.on('openingAnimationEnd', () => pswp.close());
                else pswp?.close();
            }
        },
        { capture: true },
    );
    lightbox.on('afterInit', () => {
        history.pushState({ ...history.state, ssLightbox: true }, '');
        entryAdded = true;
    });
    lightbox.on('close', () => {
        if (!entryAdded) return;
        entryAdded = false;
        if (history.state?.ssLightbox) {
            ownBackStep = true;
            history.back();
        }
    });
}

function initializeLightboxes() {
    for (const gallery of document.querySelectorAll<HTMLElement>(
        '[data-ss-lightbox-gallery]:not([data-ss-lightbox-enhanced])',
    ))
        enhance(gallery);
    for (const item of document.querySelectorAll<HTMLElement>(
        '[data-ss-lightbox-item]:not([data-ss-lightbox-enhanced])',
    )) {
        if (!item.closest('[data-ss-lightbox-gallery]')) enhance(item);
    }
}

initializeLightboxes();
document.addEventListener('astro:page-load', initializeLightboxes);
// Storybook replaces component markup without a full navigation.
new MutationObserver(initializeLightboxes).observe(document.body, {
    childList: true,
    subtree: true,
});
