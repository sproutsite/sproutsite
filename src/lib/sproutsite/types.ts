import type { Branding } from './branding.js';
import type { FormVariant } from './forms.js';
import type { SiteColors } from './site-colors.js';

export const tones = ['default', 'muted', 'brand'] as const;
export type Tone = (typeof tones)[number];
export type SectionTone = Tone | { odd: Tone; even: Tone };
export const heroTypes = ['small', 'big', 'fullscreen'] as const;
export const backgroundPositions = [
    'center',
    'top',
    'bottom',
    'left',
    'right',
] as const;
type BackgroundPosition = (typeof backgroundPositions)[number];
export interface BackgroundPositionSettings {
    'background-position'?: BackgroundPosition;
    'background-position-mobile'?: BackgroundPosition;
}
export const sectionSpacings = ['small', 'default', 'large'] as const;

export interface Link {
    label: string;
    href: string;
}

export type HeaderItem =
    | (Link & { type?: 'link'; icon?: string })
    | (Link & {
          type: 'cta';
          icon?: string;
          variant?:
              | 'primary'
              | 'secondary'
              | 'accent'
              | 'neutral'
              | 'info'
              | 'success'
              | 'warning'
              | 'error';
      })
    | { type: 'separator' }
    | { type: 'language-switcher' }
    | HeaderMenu;

/** A header entry that opens a dropdown list of links. */
export interface HeaderMenu {
    type: 'menu';
    label: string;
    icon?: string;
    links: (Link & { icon?: string })[];
}

/** Shared layout data. route has translated segments but no locale/base prefix. */
export interface LayoutComponentProps {
    site: SiteConfig;
    route: string;
}
export type HeaderProps = LayoutComponentProps;
export type FooterProps = LayoutComponentProps & {
    showStatisticsSettings?: boolean;
};

export interface SiteConfig {
    branding?: Branding;
    colors?: SiteColors;
    name: string;
    url: string;
    base: string;
    i18n: {
        locale: string;
        defaultLocale: string;
        locales: string[];
        directoryUrls?: Record<string, Record<string, string>>;
    };
    hero: BackgroundPositionSettings & {
        classes: string[];
        'background-image'?: string;
    };
    typography: {
        /** Omitted values use the selected theme's choice. */
        headings: { family?: 'serif' | 'sans-serif'; weight?: number };
        eyebrow: { family?: 'serif' | 'sans-serif'; weight?: number };
    };
    links?: {
        external?: { newTab?: boolean; icon?: boolean };
    };
    blog?: {
        hero?: { title: string; description: string; eyebrow: string };
        articles?: { heading: string };
        /** Feed area below the article list; `off` when omitted. */
        subscribe?: 'off' | 'simple' | 'full';
        /** Articles per overview page; `off` (default) lists all on one page. */
        pagination?: 'off' | number;
        /** Articles shown at first and per “Show more” click; `off` (default) shows all. */
        loadMore?: 'off' | number;
    };
    header: { links: HeaderItem[] };
    search?: { enabled: boolean };
    breadcrumbs?: { enabled: boolean };
    /** Statistics consent banner; language files may set privacyPolicy and description. */
    statistics?: {
        enabled?: boolean;
        revision?: number;
        privacyPolicy: string;
        description?: string;
        services: Record<string, unknown>[];
    };
    /** Official theme that `siteTheme` resolves to; Default when omitted. */
    theme?: 'default' | 'minimal' | 'immersive' | 'warm' | 'studio' | 'tech';
    forms?: Partial<Record<FormVariant, string>>;
    footer: BackgroundPositionSettings & {
        text: string;
        'background-image'?: string | null;
        links: Link[];
        groups?: { title: string; links: (Link & { icon?: string })[] }[];
        social?: {
            title: string;
            links: (Link & { platform: 'github' | 'instagram' | 'facebook' })[];
        };
        copyright?: string;
        showVersion?: boolean;
        builtWith?: boolean;
        languageSwitcher?: boolean;
    };
}
