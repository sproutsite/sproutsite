import type { SiteColors } from '../../lib/sproutsite/site-colors.js';
import { contrastRatio, mixWithBlack } from '../../lib/sproutsite/colors.js';

// CSS supplies the no-config defaults: the Default palette in base.css and
// foundation/tokens.css, the other palettes in their theme's theme.css. The
// palette contract test keeps these contrast references aligned with the CSS.
export const defaultColors = {
    surfaces: {
        default: '#ffffff',
        muted: '#f5f7fa',
        border: '#e2e8f0',
        text: '#0b1f3a',
    },
    primary: { color: '#134b70', content: '#ffffff' },
    secondary: { color: '#0f766e', content: '#ffffff' },
    accent: { color: '#b45309', content: '#ffffff' },
    neutral: { color: '#26334a', content: '#ffffff' },
    info: { color: '#1769aa', content: '#ffffff' },
    success: { color: '#19764b', content: '#ffffff' },
    warning: { color: '#9a5b00', content: '#ffffff' },
    error: { color: '#b42318', content: '#ffffff' },
    brand: {
        background: '#071a36',
        backgroundEnd: '#0d2b50',
        gradient: '#125b86',
        content: '#ffffff',
        highlight: '#70c6df',
        accent: '#74e33d',
    },
} satisfies SiteColors;

/** Minimal: sage green on warm paper with a terracotta accent. */
export const minimalColors = {
    surfaces: {
        default: '#ffffff',
        muted: '#f7f5f0',
        border: '#e8e4da',
        text: '#2b2a26',
    },
    primary: { color: '#2f6b5a', content: '#ffffff' },
    secondary: { color: '#5b6470', content: '#ffffff' },
    accent: { color: '#b4532a', content: '#ffffff' },
    neutral: { color: '#34403b', content: '#ffffff' },
    // Status colors are shared by every official theme.
    info: defaultColors.info,
    success: defaultColors.success,
    warning: defaultColors.warning,
    error: defaultColors.error,
    brand: {
        background: '#2f6b5a',
        backgroundEnd: '#285c4d',
        gradient: '#3a7a66',
        content: '#ffffff',
        highlight: '#f6dfb5',
        accent: '#f4a261',
    },
} satisfies SiteColors;

/** Immersive: deep-sea petrol with coral and peach accents. */
export const immersiveColors = {
    surfaces: {
        default: '#ffffff',
        muted: '#f2f7f7',
        border: '#d8e6e7',
        text: '#132a2e',
    },
    primary: { color: '#0e6670', content: '#ffffff' },
    secondary: { color: '#b73a26', content: '#ffffff' },
    accent: { color: '#a16207', content: '#ffffff' },
    neutral: { color: '#0f3d44', content: '#ffffff' },
    // Status colors are shared by every official theme.
    info: defaultColors.info,
    success: defaultColors.success,
    warning: defaultColors.warning,
    error: defaultColors.error,
    brand: {
        background: '#0a2a30',
        backgroundEnd: '#0f3d44',
        gradient: '#17656d',
        content: '#ffffff',
        highlight: '#ffc9a8',
        accent: '#ff8a65',
    },
} satisfies SiteColors;

/** Warm: brick red and olive on cream with an ochre accent. */
export const warmColors = {
    surfaces: {
        default: '#fffaf4',
        muted: '#f6ede1',
        border: '#e6d6c2',
        text: '#2f221b',
    },
    primary: { color: '#a63d24', content: '#ffffff' },
    secondary: { color: '#566b2c', content: '#ffffff' },
    accent: { color: '#8f5a0a', content: '#ffffff' },
    neutral: { color: '#3d2a20', content: '#ffffff' },
    // Status colors are shared by every official theme.
    info: defaultColors.info,
    success: defaultColors.success,
    warning: defaultColors.warning,
    error: defaultColors.error,
    brand: {
        background: '#4a1f14',
        backgroundEnd: '#6b2a1a',
        gradient: '#a63d24',
        content: '#ffffff',
        highlight: '#f7d9a8',
        accent: '#c9dd7a',
    },
} satisfies SiteColors;

/** Studio: near black on white with a vermilion accent. */
export const studioColors = {
    surfaces: {
        default: '#ffffff',
        muted: '#f3f2ef',
        border: '#dcdad4',
        text: '#141414',
    },
    primary: { color: '#141414', content: '#ffffff' },
    secondary: { color: '#5c5a55', content: '#ffffff' },
    accent: { color: '#c4381c', content: '#ffffff' },
    neutral: { color: '#2a2a2a', content: '#ffffff' },
    // Status colors are shared by every official theme.
    info: defaultColors.info,
    success: defaultColors.success,
    warning: defaultColors.warning,
    error: defaultColors.error,
    brand: {
        background: '#141414',
        backgroundEnd: '#1f1f1f',
        gradient: '#2a2a2a',
        content: '#ffffff',
        highlight: '#ff7a59',
        accent: '#ff7a59',
    },
} satisfies SiteColors;

/** Tech: light text on near black with a violet primary and cyan accent. */
export const techColors = {
    surfaces: {
        default: '#0b0d14',
        muted: '#12151f',
        border: '#272c3b',
        text: '#e6e8f0',
    },
    primary: { color: '#a78bfa', content: '#0b0d14' },
    secondary: { color: '#94a3b8', content: '#0b0d14' },
    accent: { color: '#22d3ee', content: '#0b0d14' },
    neutral: { color: '#d4d8e4', content: '#0b0d14' },
    // The only theme with its own status colors: the shared ones are made
    // for light pages and are too dark as text on Tech's dark surfaces.
    info: { color: '#60a5fa', content: '#0b0d14' },
    success: { color: '#34d399', content: '#0b0d14' },
    warning: { color: '#fbbf24', content: '#0b0d14' },
    error: { color: '#f87171', content: '#0b0d14' },
    brand: {
        background: '#120f2e',
        backgroundEnd: '#1a1545',
        gradient: '#2b2266',
        content: '#ffffff',
        highlight: '#67e8f9',
        accent: '#a78bfa',
    },
} satisfies SiteColors;

/** Default palette of each official theme, selected by the theme's `colors`. */
export const palettes = {
    default: defaultColors,
    minimal: minimalColors,
    immersive: immersiveColors,
    warm: warmColors,
    studio: studioColors,
    tech: techColors,
};
export type PaletteName = keyof typeof palettes;

export const colorVariables = {
    surfaces: {
        default: '--color-base-100',
        muted: '--color-base-200',
        border: '--color-base-300',
        text: '--color-base-content',
    },
    primary: { color: '--color-primary', content: '--color-primary-content' },
    secondary: {
        color: '--color-secondary',
        content: '--color-secondary-content',
    },
    accent: { color: '--color-accent', content: '--color-accent-content' },
    neutral: { color: '--color-neutral', content: '--color-neutral-content' },
    info: { color: '--color-info', content: '--color-info-content' },
    success: { color: '--color-success', content: '--color-success-content' },
    warning: { color: '--color-warning', content: '--color-warning-content' },
    error: { color: '--color-error', content: '--color-error-content' },
    brand: {
        background: '--color-hero-navy',
        backgroundEnd: '--color-hero-midnight',
        gradient: '--color-hero-ocean',
        content: '--color-brand-content',
        highlight: '--color-hero-cyan',
        accent: '--color-hero-green',
    },
    // No palette defaults: unset variables fall back to `brand` in the banner CSS.
    consent: {
        background: '--color-consent-background',
        backgroundEnd: '--color-consent-background-end',
        content: '--color-consent-content',
    },
} satisfies {
    [G in keyof Required<SiteColors>]: {
        [K in keyof Required<Required<SiteColors>[G]>]: `--${string}`;
    };
};

const buttonRoles = [
    'primary',
    'secondary',
    'accent',
    'neutral',
    'info',
    'success',
    'warning',
    'error',
] as const;

type Palette = {
    [G in keyof typeof defaultColors]: Record<
        keyof (typeof defaultColors)[G],
        string
    >;
};

export function resolveColors(
    input?: SiteColors,
    palette: PaletteName = 'default',
): Palette {
    const base = palettes[palette];
    return {
        surfaces: { ...base.surfaces, ...input?.surfaces },
        primary: { ...base.primary, ...input?.primary },
        secondary: { ...base.secondary, ...input?.secondary },
        accent: { ...base.accent, ...input?.accent },
        neutral: { ...base.neutral, ...input?.neutral },
        info: { ...base.info, ...input?.info },
        success: { ...base.success, ...input?.success },
        warning: { ...base.warning, ...input?.warning },
        error: { ...base.error, ...input?.error },
        brand: { ...base.brand, ...input?.brand },
    };
}

/** Checks known solid text/surface pairs, not image overlays or all component states. */
export function colorContrastIssues(
    input?: SiteColors,
    paletteName: PaletteName = 'default',
): string[] {
    if (!input) return [];
    const palette = resolveColors(input, paletteName);
    const issues: string[] = [];
    const check = (
        foreground: string,
        background: string,
        field: string,
        against: string,
        minimum = 4.5,
    ) => {
        const ratio = contrastRatio(foreground, background);
        if (ratio < minimum)
            issues.push(
                `${field} against ${against}: ${ratio.toFixed(2)}:1; expected at least ${minimum}:1. Choose a darker/lighter color or adjust the matching content color.`,
            );
    };
    for (const role of buttonRoles) {
        if (input[role])
            check(
                palette[role].content,
                palette[role].color,
                `colors.${role}.content`,
                `colors.${role}.color`,
            );
    }
    if (input.surfaces) {
        for (const surface of ['default', 'muted'] as const)
            check(
                palette.surfaces.text,
                palette.surfaces[surface],
                'colors.surfaces.text',
                `colors.surfaces.${surface}`,
            );
    }
    // Primary is also used for running-text links and eyebrows.
    if (input.primary || input.surfaces) {
        for (const surface of ['default', 'muted'] as const)
            check(
                palette.primary.color,
                palette.surfaces[surface],
                'colors.primary.color',
                `colors.surfaces.${surface}`,
            );
    }
    if (input.brand) {
        for (const background of [
            'background',
            'backgroundEnd',
            'gradient',
        ] as const) {
            check(
                palette.brand.content,
                palette.brand[background],
                'colors.brand.content',
                `colors.brand.${background}`,
            );
            if (background !== 'gradient')
                check(
                    palette.brand.highlight,
                    palette.brand[background],
                    'colors.brand.highlight',
                    `colors.brand.${background}`,
                );
        }
        check(
            palette.brand.accent,
            palette.brand.background,
            'colors.brand.accent',
            'colors.brand.background',
            3,
        );
    }
    const { consent } = input;
    if (consent) {
        // Mirrors the fallbacks in StatisticsConsent.astro: an omitted end
        // color continues the consent background, then brand.backgroundEnd.
        const [content, contentField] = consent.content
            ? [consent.content, 'colors.consent.content']
            : [palette.brand.content, 'colors.brand.content'];
        const start: [string, string] = consent.background
            ? [consent.background, 'colors.consent.background']
            : [palette.brand.background, 'colors.brand.background'];
        const end: [string, string] = consent.backgroundEnd
            ? [consent.backgroundEnd, 'colors.consent.backgroundEnd']
            : consent.background
              ? start
              : [palette.brand.backgroundEnd, 'colors.brand.backgroundEnd'];
        for (const [background, field] of new Map([start, end]))
            check(content, background, contentField, field);
    }
    return issues;
}

/** Validated values only; no arbitrary CSS names or expressions enter markup. */
export function colorStyles(
    input?: SiteColors,
    source = 'site configuration',
    palette: PaletteName = 'default',
): Record<string, string> {
    const issues = colorContrastIssues(input, palette);
    if (issues.length)
        throw new Error(`Invalid ${source}: ${issues.join('; ')}`);
    const styles: Record<string, string> = {};
    for (const group of Object.keys(colorVariables) as (keyof SiteColors)[]) {
        const values = input?.[group];
        if (!values) continue;
        const variables: Record<string, string> = colorVariables[group];
        for (const [key, value] of Object.entries(values))
            if (value !== undefined) styles[variables[key]!] = value;
    }
    if (input?.brand?.background)
        styles['--ss-hero-image-overlay'] = input.brand.background;
    Object.assign(styles, buttonHoverStyles(input, palette));
    return styles;
}

/**
 * Filled buttons darken to 76% in Oklab on hover and switch their text to
 * `brand.highlight` (see foundation/links.css). The default palette reaches
 * 4.5:1 for every role. For a configured palette, keep the highlight only
 * where it still reaches 4.5:1, otherwise use the role's content color on the
 * darkened background, and as a last resort keep the regular button colors.
 */
function buttonHoverStyles(
    input: SiteColors | undefined,
    paletteName: PaletteName,
): Record<string, string> {
    if (!input || !(buttonRoles.some((role) => input[role]) || input.brand))
        return {};
    const palette = resolveColors(input, paletteName);
    const styles: Record<string, string> = {};
    for (const role of buttonRoles) {
        const { color, content } = palette[role];
        const hover = mixWithBlack(color, 0.76);
        if (contrastRatio(palette.brand.highlight, hover) >= 4.5) continue;
        if (contrastRatio(content, hover) < 4.5)
            styles[`--ss-btn-${role}-hover-bg`] = color;
        styles[`--ss-btn-${role}-hover-content`] = content;
    }
    return styles;
}
