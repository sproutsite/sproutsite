import type { Locale } from './locales.js';

/** One parent page in the breadcrumb trail; `route` is the logical route without locale prefix or base. */
export interface BreadcrumbItem {
    label: string;
    route: string;
}

const homeLabels: Record<Locale, string> = { en: 'Home', de: 'Startseite' };

/** Accessible name of the breadcrumb navigation. */
export const breadcrumbNavigationLabels: Record<Locale, string> = {
    en: 'Breadcrumb',
    de: 'Brotkrümelnavigation',
};

/**
 * Returns the parent pages of `route`, from the homepage down to the direct
 * parent. The current page is not part of the trail: its H1 follows directly.
 * Grouping directories without their own page are skipped, because they have
 * no URL to link to. Top-level pages, whose only parent is the homepage,
 * return an empty trail; the logo already links home.
 *
 * `labels` maps every published logical route to its breadcrumb label.
 */
export function breadcrumbTrail(
    route: string,
    labels: ReadonlyMap<string, string>,
    locale: Locale,
): BreadcrumbItem[] {
    const segments = route.split('/').filter(Boolean);
    const trail: BreadcrumbItem[] = [
        { label: labels.get('/') ?? homeLabels[locale], route: '/' },
    ];
    for (let depth = 1; depth < segments.length; depth += 1) {
        const parent = `/${segments.slice(0, depth).join('/')}/`;
        const label = labels.get(parent);
        if (label !== undefined) trail.push({ label, route: parent });
    }
    return trail.length > 1 ? trail : [];
}
