import Breadcrumbs from '../../../src/themes/base/components/molecules/Breadcrumbs/Breadcrumbs.astro';

// Breadcrumbs only read the locale settings and the base path of `site`.
const site = (locale: 'en' | 'de') => ({
    base: '/',
    i18n: { locale, defaultLocale: 'en', locales: ['en', 'de'] },
});

export default {
    title: 'Molecules/Breadcrumbs',
    component: Breadcrumbs,
    tags: ['autodocs'],
    parameters: { layout: 'padded' },
};

export const TwoLevels = {
    args: {
        site: site('en'),
        items: [
            { label: 'Home', route: '/' },
            { label: 'Services', route: '/services/' },
        ],
    },
};

export const ThreeLevels = {
    args: {
        site: site('en'),
        items: [
            { label: 'Home', route: '/' },
            { label: 'Services', route: '/services/' },
            { label: 'Backup', route: '/services/backup/' },
        ],
    },
};

export const German = {
    args: {
        site: site('de'),
        items: [
            { label: 'Startseite', route: '/' },
            { label: 'Leistungen', route: '/leistungen/' },
        ],
    },
};
