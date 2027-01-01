import type { Locale } from '../../../lib/sproutsite/locales.js';
import { z } from 'zod';
import { parse } from 'yaml';
import english from './en.yaml?raw';
import german from './de.yaml?raw';

const messagesSchema = z
    .object({
        skipToContent: z.string().trim().min(1),
        primaryNavigation: z.string().trim().min(1),
        languageSwitcher: z.string().trim().min(1),
        openMenu: z.string().trim().min(1),
        closeMenu: z.string().trim().min(1),
        footerNavigation: z.string().trim().min(1),
        home: z.string().trim().min(1),
        blogEyebrow: z.string().trim().min(1),
        blogDescription: z.string().trim().min(1),
        blogHeading: z.string().trim().min(1),
        readMore: z.string().trim().min(1),
        blogFeed: z.string().trim().min(1),
        blogFeedHint: z.string().trim().min(1),
        blogFeedCopy: z.string().trim().min(1),
        blogFeedCopied: z.string().trim().min(1),
        blogFeedCopyFailed: z.string().trim().min(1),
        blogFeedOpen: z.string().trim().min(1),
        paginationLabel: z.string().trim().min(1),
        paginationPrevious: z.string().trim().min(1),
        paginationNext: z.string().trim().min(1),
        paginationPage: z.string().trim().min(1),
        paginationStatus: z.string().trim().min(1),
        blogShowMore: z.string().trim().min(1),
        blogShowMoreOne: z.string().trim().min(1),
        blogShownMore: z.string().trim().min(1),
        blogShownMoreOne: z.string().trim().min(1),
        foundationDefault: z.string().trim().min(1),
        foundationMuted: z.string().trim().min(1),
        foundationBorder: z.string().trim().min(1),
        foundationText: z.string().trim().min(1),
        foundationPrimary: z.string().trim().min(1),
        foundationSecondary: z.string().trim().min(1),
        foundationAccent: z.string().trim().min(1),
        foundationNeutral: z.string().trim().min(1),
        foundationInfo: z.string().trim().min(1),
        foundationSuccess: z.string().trim().min(1),
        foundationWarning: z.string().trim().min(1),
        foundationError: z.string().trim().min(1),
        foundationSquare: z.string().trim().min(1),
        foundationFields: z.string().trim().min(1),
        foundationBoxes: z.string().trim().min(1),
        foundationNoShadow: z.string().trim().min(1),
        foundationSmall: z.string().trim().min(1),
        foundationSoft: z.string().trim().min(1),
        foundationRaised: z.string().trim().min(1),
        foundationDisplayLabel: z.string().trim().min(1),
        foundationDisplay: z.string().trim().min(1),
        foundationHeadingLabel: z.string().trim().min(1),
        foundationHeading: z.string().trim().min(1),
        foundationBodyLabel: z.string().trim().min(1),
        foundationBody: z.string().trim().min(1),
        foundationFocus: z.string().trim().min(1),
        foundationFocusLink: z.string().trim().min(1),
        lightboxEnlarge: z.string().trim().min(1),
        lightboxClose: z.string().trim().min(1),
        lightboxZoom: z.string().trim().min(1),
        lightboxPrevious: z.string().trim().min(1),
        lightboxNext: z.string().trim().min(1),
        lightboxError: z.string().trim().min(1),
        carouselLabel: z.string().trim().min(1),
        carouselRole: z.string().trim().min(1),
        carouselPrevious: z.string().trim().min(1),
        carouselNext: z.string().trim().min(1),
        carouselPause: z.string().trim().min(1),
        carouselPlay: z.string().trim().min(1),
        externalPrivacy: z.string().trim().min(1),
        externalAlways: z.string().trim().min(1),
        externalRevoke: z.string().trim().min(1),
        externalRevoked: z.string().trim().min(1),
        mapLoad: z.string().trim().min(1),
        mapNotice: z.string().trim().min(1),
        mapOpen: z.string().trim().min(1),
        videoLoad: z.string().trim().min(1),
        videoNotice: z.string().trim().min(1),
        videoOpen: z.string().trim().min(1),
        embedConsentScript: z.string().trim().min(1),
        contactAddress: z.string().trim().min(1),
        contactPhone: z.string().trim().min(1),
        contactEmail: z.string().trim().min(1),
        contactHours: z.string().trim().min(1),
        embedConsentEmpty: z.string().trim().min(1),
        embedConsentList: z.string().trim().min(1),
        embedConsentUntil: z.string().trim().min(1),
        embedConsentRevoke: z.string().trim().min(1),
        embedConsentRevoked: z.string().trim().min(1),
    })
    .strict();

export type { Locale };
export type MessageKey = keyof z.infer<typeof messagesSchema>;

function loadMessages(source: string) {
    return messagesSchema.parse(parse(source));
}

const messages: Record<Locale, z.infer<typeof messagesSchema>> = {
    en: loadMessages(english),
    de: loadMessages(german),
};

export function t(locale: Locale, key: MessageKey): string {
    return messages[locale][key];
}
