/**
 * Locales with built-in content and theme support.
 *
 * Content source files without a locale suffix are English; German files use
 * the `.de` suffix. This is independent of `i18n.defaultLocale`. Further
 * locales are not supported yet.
 */
export const supportedLocales = ['en', 'de'] as const;

export type Locale = (typeof supportedLocales)[number];

/** Returns the locale of a content entry ID from its optional `.de` suffix. */
export function localeOf(id: string): Locale {
    return id.endsWith('.de') ? 'de' : 'en';
}

/** Removes the locale suffix so translations share one logical ID. */
export function logicalId(id: string): string {
    return id.replace(/\.de$/, '');
}

/** Maps a locale value to a supported locale; other values use English. */
export function supportedLocale(locale: string | undefined): Locale {
    return locale === 'de' ? 'de' : 'en';
}
