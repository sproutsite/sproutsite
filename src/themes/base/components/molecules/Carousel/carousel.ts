// Adds previous and next buttons to every carousel. Without JavaScript the
// row still scrolls by swiping, with the trackpad or with Shift + mouse wheel.
// With data-ss-carousel-autoplay the row also moves on by itself. It holds
// while the pointer or the focus is inside, while it is off screen or the tab
// is hidden, stops for good once a visitor swipes, uses a button or opens an
// image, and never starts when reduced motion is requested.
// In the center layout the script marks the image nearest to the middle as
// current; the buttons move one image at a time, and a click or the keyboard
// focus on a neighbor first brings it to the middle instead of opening it.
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

    const center = carousel.classList.contains('ss-carousel--center');
    const items = () =>
        [...track.children].filter(
            (child): child is HTMLElement => child instanceof HTMLElement,
        );
    const behavior = (): ScrollBehavior =>
        reducedMotion.matches ? 'auto' : 'smooth';
    const offsetFromMiddle = (item: HTMLElement) => {
        const itemBox = item.getBoundingClientRect();
        const trackBox = track.getBoundingClientRect();
        return (
            itemBox.left +
            itemBox.width / 2 -
            (trackBox.left + trackBox.width / 2)
        );
    };
    const current = () =>
        items().reduce<HTMLElement | undefined>(
            (nearest, item) =>
                !nearest ||
                Math.abs(offsetFromMiddle(item)) <
                    Math.abs(offsetFromMiddle(nearest))
                    ? item
                    : nearest,
            undefined,
        );
    const scrollToMiddle = (item: HTMLElement) =>
        track.scrollBy({ left: offsetFromMiddle(item), behavior: behavior() });
    const markCurrent = (nearest = current()) => {
        for (const item of items())
            item.toggleAttribute('data-ss-carousel-current', item === nearest);
    };

    const scrollByItem = (direction: 1 | -1) => {
        if (center) {
            const from = current();
            const to =
                direction === 1
                    ? from?.nextElementSibling
                    : from?.previousElementSibling;
            if (to instanceof HTMLElement) scrollToMiddle(to);
            return;
        }
        const item = track.firstElementChild as HTMLElement | null;
        if (!item) return;
        const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
        track.scrollBy({
            left: direction * (item.offsetWidth + gap),
            behavior: reducedMotion.matches ? 'auto' : 'smooth',
        });
    };

    const autoplay = setUpAutoplay(carousel, track, controls, scrollByItem);

    previous.addEventListener('click', () => {
        autoplay?.stop();
        if (previous.getAttribute('aria-disabled') !== 'true') scrollByItem(-1);
    });
    next.addEventListener('click', () => {
        autoplay?.stop();
        if (next.getAttribute('aria-disabled') !== 'true') scrollByItem(1);
    });
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    update();

    if (!center) return;
    let frame = 0;
    const scheduleMark = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => markCurrent());
    };
    track.addEventListener('scroll', scheduleMark, { passive: true });
    new ResizeObserver(scheduleMark).observe(track);
    markCurrent();
    const imageOf = (target: EventTarget | null) =>
        target instanceof Element
            ? target.closest<HTMLElement>('.ss-carousel-image')
            : null;
    // Runs before the lightbox, which listens on the track while bubbling.
    track.addEventListener(
        'click',
        (event) => {
            const item = imageOf(event.target);
            if (!item || item.hasAttribute('data-ss-carousel-current')) return;
            event.preventDefault();
            event.stopPropagation();
            autoplay?.stop();
            scrollToMiddle(item);
        },
        { capture: true },
    );
    // Tab to a neighbor brings it to the middle, so Enter opens that image.
    track.addEventListener('focusin', (event) => {
        // A mouse press also focuses the link; the click handler covers it.
        if (
            !(event.target instanceof Element) ||
            !event.target.matches(':focus-visible')
        )
            return;
        const item = imageOf(event.target);
        if (!item || item.hasAttribute('data-ss-carousel-current')) return;
        scrollToMiddle(item);
        markCurrent(item);
    });
}

function setUpAutoplay(
    carousel: HTMLElement,
    track: HTMLElement,
    controls: HTMLElement,
    scrollByItem: (direction: 1 | -1) => void,
) {
    const seconds = Number(carousel.dataset.ssCarouselAutoplay);
    const toggle = carousel.querySelector<HTMLButtonElement>(
        '[data-ss-carousel-toggle]',
    );
    const bar = carousel.querySelector<HTMLElement>(
        '.ss-carousel__progress-bar',
    );
    if (!seconds || !toggle || !bar) return undefined;

    const duration = seconds * 1000;
    let playing = !reducedMotion.matches;
    let hovered = false;
    let focused = false;
    let visible = false;
    let elapsed = 0;
    let last: number | undefined;

    const render = () => {
        carousel.dataset.ssCarouselPlaying = String(playing);
        toggle.setAttribute(
            'aria-label',
            (playing ? toggle.dataset.labelPause : toggle.dataset.labelPlay) ??
                '',
        );
        bar.style.transform = `scaleX(${elapsed / duration})`;
    };

    const advance = () => {
        const max = track.scrollWidth - track.clientWidth;
        if (track.scrollLeft >= max - 1)
            track.scrollTo({
                left: 0,
                behavior: reducedMotion.matches ? 'auto' : 'smooth',
            });
        else scrollByItem(1);
    };

    const tick = (now: number) => {
        const running =
            playing &&
            !hovered &&
            !focused &&
            visible &&
            !document.hidden &&
            !controls.hidden;
        if (running && last !== undefined) elapsed += now - last;
        last = running ? now : undefined;
        if (elapsed >= duration) {
            elapsed = 0;
            advance();
        }
        render();
        if (playing) requestAnimationFrame(tick);
    };

    const play = () => {
        if (playing || reducedMotion.matches) return;
        playing = true;
        last = undefined;
        requestAnimationFrame(tick);
    };
    const stop = () => {
        playing = false;
        elapsed = 0;
        last = undefined;
        render();
    };

    toggle.addEventListener('click', () => (playing ? stop() : play()));
    // A swipe, the mouse wheel or a click on an image ends autoplay for good.
    for (const type of ['pointerdown', 'wheel', 'touchstart'] as const)
        track.addEventListener(type, stop, { passive: true });
    carousel.addEventListener('pointerenter', () => (hovered = true));
    carousel.addEventListener('pointerleave', () => (hovered = false));
    carousel.addEventListener('focusin', (event) => {
        // The pause button itself does not hold the timer, so its label stays true.
        focused = event.target !== toggle;
    });
    carousel.addEventListener('focusout', () => (focused = false));
    new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
    }).observe(carousel);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) stop();
    });

    render();
    if (playing) requestAnimationFrame(tick);
    return { stop };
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
