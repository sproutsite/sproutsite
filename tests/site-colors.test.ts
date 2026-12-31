import assert from 'node:assert/strict';
import {
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { stringify } from 'yaml';
import { siteColorsSchema } from '../src/lib/sproutsite/site-colors.js';
import {
    contrastRatio,
    mixWithBlack,
    surfaceTone,
} from '../src/lib/sproutsite/colors.js';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';
import {
    colorStyles,
    colorVariables,
    defaultColors,
    colorContrastIssues,
    palettes,
} from '../src/themes/base/colors.js';

test('validates partial opaque palettes and rejects unknown fields or CSS expressions', () => {
    assert.deepEqual(siteColorsSchema.parse({ primary: { color: '#ABC' } }), {
        primary: { color: '#ABC' },
    });
    for (const invalid of [
        null,
        [],
        '#123',
        { typo: '#123' },
        { primary: '#123456' },
        { primary: { colour: '#123' } },
        { primary: { color: 'red' } },
        { primary: { color: '#1234' } },
        { brand: { background: '#12345678' } },
        { surfaces: { default: 'var(--test)' } },
        { primary: { color: '#123; color: red' } },
    ])
        assert.equal(siteColorsSchema.safeParse(invalid).success, false);
});

test('Minimal, Immersive, Warm, Studio and Tech palettes match their theme CSS and pass the contrast rules', () => {
    for (const name of [
        'minimal',
        'immersive',
        'warm',
        'studio',
        'tech',
    ] as const) {
        const css =
            readFileSync(`src/themes/${name}/styles/theme.css`, 'utf8') +
            readFileSync('src/themes/base/styles/base.css', 'utf8');
        const palette = palettes[name];
        for (const group of Object.keys(palette) as (keyof typeof palette)[]) {
            const variables: Record<string, string> = colorVariables[group];
            for (const [key, value] of Object.entries(palette[group]))
                assert.ok(
                    css.includes(`${variables[key]}: ${value};`),
                    `${name} drift: ${group}.${key}`,
                );
        }
        assert.deepEqual(colorContrastIssues(palette, name), []);
        assert.deepEqual(colorStyles(undefined, 'test', name), {});
    }
    // A partial override is checked against the selected theme's palette:
    // pale-lavender button text passes on Immersive's petrol primary but not
    // on Minimal's sage green one.
    const paleText = { primary: { content: '#ddd6fe' } };
    assert.doesNotThrow(() => colorStyles(paleText, 'test', 'immersive'));
    assert.throws(
        () => colorStyles(paleText, 'test', 'minimal'),
        /colors\.primary\.content/,
    );
});

test('palette defaults match the standalone CSS and omission emits no overrides', () => {
    const css =
        readFileSync('src/themes/base/styles/base.css', 'utf8') +
        readFileSync('src/themes/base/styles/foundation/tokens.css', 'utf8');
    for (const group of Object.keys(
        defaultColors,
    ) as (keyof typeof defaultColors)[]) {
        const variables: Record<string, string> = colorVariables[group];
        for (const [key, value] of Object.entries(defaultColors[group]))
            assert.ok(
                css.includes(`${variables[key]}: ${value};`),
                `Default drift: ${group}.${key}`,
            );
    }
    assert.deepEqual(colorStyles(), {});
    assert.deepEqual(colorContrastIssues(defaultColors), []);
    assert.deepEqual(colorStyles({ primary: { color: '#134b70' } }), {
        '--color-primary': '#134b70',
    });
    assert.deepEqual(colorStyles({ surfaces: { border: '#ccc' } }), {
        '--color-base-300': '#ccc',
    });
});

test('checks real foreground/background pairs, including inherited defaults and running-text links', () => {
    assert.equal(contrastRatio('#000', '#fff'), 21);
    assert.equal(contrastRatio('#123456', '#123456'), 1);
    assert.throws(
        () => colorStyles({ primary: { color: '#fff' } }),
        /colors.primary.content.*21|colors.primary.content.*1.00/,
    );
    assert.throws(
        () => colorStyles({ surfaces: { text: '#eee' } }),
        /colors.surfaces.text/,
    );
    assert.throws(
        () => colorStyles({ primary: { color: '#fff', content: '#000' } }),
        /colors.primary.color.*colors.surfaces/,
    );
    assert.throws(
        () => colorStyles({ brand: { content: '#111' } }),
        /colors.brand.content/,
    );
    assert.throws(
        () => colorStyles({ brand: { highlight: '#071a36' } }),
        /colors.brand.highlight/,
    );
    assert.throws(
        () => colorStyles({ brand: { accent: '#071a36' } }),
        /colors.brand.accent/,
    );
    assert.deepEqual(
        colorContrastIssues({
            primary: { color: '#234e52' },
            brand: { content: '#fff' },
        }),
        [],
    );
});

test('consent banner colors are optional, follow brand when omitted and pass the contrast check', () => {
    const css = readFileSync('src/package/StatisticsConsent.astro', 'utf8');
    for (const variable of Object.values(colorVariables.consent))
        assert.match(css, new RegExp(String.raw`var\(\s*${variable},`));
    assert.deepEqual(
        siteColorsSchema.parse({ consent: { background: '#f5f7fa' } }),
        { consent: { background: '#f5f7fa' } },
    );
    for (const invalid of [
        { consent: '#fff' },
        { consent: { color: '#fff' } },
        { consent: { background: 'white' } },
    ])
        assert.equal(siteColorsSchema.safeParse(invalid).success, false);
    assert.deepEqual(
        colorStyles({
            consent: {
                background: '#f5f7fa',
                backgroundEnd: '#e2e8f0',
                content: '#0b1f3a',
            },
        }),
        {
            '--color-consent-background': '#f5f7fa',
            '--color-consent-background-end': '#e2e8f0',
            '--color-consent-content': '#0b1f3a',
        },
    );
    // The inherited white brand text fails on a light consent background,
    // which also continues as the gradient's end color.
    assert.deepEqual(
        colorContrastIssues({ consent: { background: '#f5f7fa' } }).map(
            (issue) => issue.split(':')[0],
        ),
        ['colors.brand.content against colors.consent.background'],
    );
    // Dark consent text is checked against the inherited brand backgrounds.
    assert.throws(
        () => colorStyles({ consent: { content: '#0b1f3a' } }),
        /colors\.consent\.content against colors\.brand\.background:.*colors\.consent\.content against colors\.brand\.backgroundEnd/,
    );
    assert.throws(
        () =>
            colorStyles({
                consent: { background: '#071a36', backgroundEnd: '#f5f7fa' },
            }),
        /colors\.brand\.content against colors\.consent\.backgroundEnd/,
    );
    assert.deepEqual(
        colorContrastIssues({ consent: { background: '#2f6b5a' } }, 'minimal'),
        [],
    );
});

test('locale palettes inherit individual fields, including an overridden colour with inherited content', () => {
    const root = mkdtempSync(join(tmpdir(), 'sproutsite-palette-'));
    mkdirSync(join(root, 'src/content'), { recursive: true });
    const file = join(root, 'src/content/site.yaml');
    const base = {
        name: 'Website',
        url: 'https://example.com',
        base: '/',
        i18n: { locale: 'en', defaultLocale: 'en', locales: ['en', 'de'] },
        header: { links: [{ label: 'Home', href: '/' }] },
        footer: { text: 'Footer', links: [] },
    };
    try {
        writeFileSync(file, stringify(base));
        assert.equal(loadSiteConfig('en', root).colors, undefined);
        writeFileSync(
            file,
            stringify({
                ...base,
                colors: {
                    primary: { color: '#134b70', content: '#fff' },
                    surfaces: { border: '#ddd' },
                },
            }),
        );
        writeFileSync(
            join(root, 'src/content/site.de.yaml'),
            stringify({ colors: { primary: { color: '#527b37' } } }),
        );
        const german = loadSiteConfig('de', root).colors;
        assert.deepEqual(german, {
            primary: { color: '#527b37', content: '#fff' },
            surfaces: { border: '#ddd' },
        });
        assert.equal(colorStyles(german)['--color-primary'], '#527b37');
        writeFileSync(
            file,
            stringify({ ...base, colors: { surfaces: { text: 'red' } } }),
        );
        assert.throws(
            () => loadSiteConfig('en', root),
            /site.yaml.*colors.surfaces.text/,
        );
    } finally {
        rmSync(root, { recursive: true, force: true });
    }
});

test('filled button hover keeps at least 4.5:1 for configured palettes', () => {
    // Matches Chromium's color-mix(in oklab, #ffffff 76%, black).
    assert.equal(mixWithBlack('#ffffff', 0.76), '#b1b1b1');
    for (const role of [
        'primary',
        'secondary',
        'accent',
        'neutral',
        'info',
        'success',
        'warning',
        'error',
    ] as const)
        assert.ok(
            contrastRatio(
                defaultColors.brand.highlight,
                mixWithBlack(defaultColors[role].color, 0.76),
            ) >= 4.5,
            `Default hover contrast: ${role}`,
        );
    // Unchanged button colors keep the cyan hover text.
    assert.deepEqual(colorStyles({ surfaces: { border: '#ccc' } }), {
        '--color-base-300': '#ccc',
    });
    // Cyan on darkened green fails; the white content color passes.
    assert.deepEqual(colorStyles({ primary: { color: '#527b37' } }), {
        '--color-primary': '#527b37',
        '--ss-btn-primary-hover-content': '#ffffff',
    });
    // A white button with navy text: navy on the darkened gray passes.
    assert.deepEqual(
        colorStyles({ secondary: { color: '#ffffff', content: '#0b1f3a' } }),
        {
            '--color-secondary': '#ffffff',
            '--color-secondary-content': '#0b1f3a',
            '--ss-btn-secondary-hover-content': '#0b1f3a',
        },
    );
    // Neither fits the darkened background: keep the regular colors.
    const styles = colorStyles({
        warning: { color: '#8a8a8a', content: '#000000' },
    });
    assert.equal(styles['--ss-btn-warning-hover-bg'], '#8a8a8a');
    assert.equal(styles['--ss-btn-warning-hover-content'], '#000000');
    // Each emitted pair reaches 4.5:1.
    for (const input of [
        { primary: { color: '#527b37' } },
        { secondary: { color: '#ffffff', content: '#0b1f3a' } },
        { warning: { color: '#8a8a8a', content: '#000000' } },
        { brand: { highlight: '#ffffff' } },
    ]) {
        const result = colorStyles(input);
        for (const role of Object.keys(input))
            if (role !== 'brand') {
                const content = result[`--ss-btn-${role}-hover-content`];
                const background =
                    result[`--ss-btn-${role}-hover-bg`] ??
                    mixWithBlack(result[`--color-${role}`]!, 0.76);
                if (content)
                    assert.ok(contrastRatio(content, background) >= 4.5);
            }
    }
});

test('explicit surfaces pick the text side with more contrast', () => {
    // Light content surfaces from the Showcase, also short and with alpha.
    for (const light of ['#e9efdf', '#f2f6ed', '#fff', '#ffffffcc'] as const)
        assert.equal(surfaceTone(light), 'light');
    for (const dark of ['#0b1f3a', '#134b70', '#000', '#2f6b5a80'] as const)
        assert.equal(surfaceTone(dark), 'dark');
});
