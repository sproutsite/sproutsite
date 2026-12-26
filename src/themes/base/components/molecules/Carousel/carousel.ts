// Adds previous and next buttons to every carousel. Without JavaScript the
// row still scrolls by swiping, with the trackpad or with Shift + mouse wheel.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function enhance(carousel: HTMLElement) {
    const track = carousel.querySelector<HTMLElement>('.ss-carousel__track');
    const controls = carousel.querySelector<HTMLElement>(
        '.ss-carousel__controls',
    );
    const previous = carousel.querySelector<HTMLButtonElement>(
        '[data-ss-carousel-previous]',
    );
    const next = carousel.querySelector<HTMLButtonElement>(
        '[data-ss-carousel-next]',
    );
    if (!track || !controls || !previous || !next) return;
    carousel.dataset.ssCarouselEnhanced = 'true';

    // aria-disabled keeps a focused button focusable at the end of the row.
    const update = () => {
        const max = track.scrollWidth - track.clientWidth;
        controls.hidden = max <= 1;
        previous.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
        next.setAttribute('aria-disabled', String(track.scrollLeft >= max - 1));
    };

    const scrollByItem = (direction: 1 | -1) => {
        const item = track.firstElementChild as HTMLElement | null;
        if (!item) return;
        const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
        track.scrollBy({
            left: direction * (item.offsetWidth + gap),
            behavior: reducedMotion.matches ? 'auto' : 'smooth',
        });
    };

    previous.addEventListener('click', () => {
        if (previous.getAttribute('aria-disabled') !== 'true') scrollByItem(-1);
    });
    next.addEventListener('click', () => {
        if (next.getAttribute('aria-disabled') !== 'true') scrollByItem(1);
    });
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    update();
}

function initializeCarousels() {
    for (const carousel of document.querySelectorAll<HTMLElement>(
        '[data-ss-carousel]:not([data-ss-carousel-enhanced])',
    ))
        enhance(carousel);
}

initializeCarousels();
document.addEventListener('astro:page-load', initializeCarousels);
// Storybook replaces component markup without a full navigation.
new MutationObserver(initializeCarousels).observe(document.body, {
    childList: true,
    subtree: true,
});
