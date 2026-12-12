// Counts cards with hover hints per rendered page. Astro passes the same
// Request to every component of one page render, so the IDs are unique within
// the page and identical in every build.
const hintCounts = new WeakMap<Request, number>();

/** Returns the ID prefix for a card's hover hints, unique within the rendered page. */
export function cardHintPrefix(request: Request): string {
    const count = (hintCounts.get(request) ?? 0) + 1;
    hintCounts.set(request, count);
    return `ss-card-hint-${count}`;
}
