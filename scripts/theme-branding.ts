// Theme-colored Sproutsite branding for local starter previews, like the
// theme demos: the monochrome Sproutsite symbol in the theme's primary color
// as logo and favicons, with a lighter tint for dark surfaces and a dark
// color scheme. Only previews use it; the starter templates keep their
// neutral branding.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parseDocument } from 'yaml';
import { palettes, type PaletteName } from '../src/themes/base/colors.js';
import { contrastRatio } from '../src/lib/sproutsite/colors.js';

const sourceColor = '#0b1f3a';
const source = readFileSync(
    fileURLToPath(
        new URL(
            '../public/brand/sproutsite-symbol-mono-navy.svg',
            import.meta.url,
        ),
    ),
    'utf8',
);
if (!source.includes(sourceColor))
    throw new Error(
        `The Sproutsite symbol must be filled with ${sourceColor}.`,
    );

/** Mixes `share` white into a #rrggbb color. */
const lighten = (color: string, share: number) =>
    '#' +
    [1, 3, 5]
        .map((index) => {
            const channel = Number.parseInt(color.slice(index, index + 2), 16);
            return Math.round(channel + (255 - channel) * share)
                .toString(16)
                .padStart(2, '0');
        })
        .join('');

/**
 * The tint for dark surfaces and a dark color scheme: at least 30 % white,
 * more until the symbol reaches 3:1 against a dark browser tab bar such as
 * #202124 and against the theme's brand surface, which the header over the
 * hero and the footer use. A near-black or sage primary color needs more
 * white than navy or brick.
 */
const darkTint = (color: string, brand: string) => {
    let share = 0.3;
    const tint = () => lighten(color, share);
    while (
        Math.min(
            contrastRatio(tint(), '#202124'),
            contrastRatio(tint(), brand),
        ) < 3
    )
        share += 0.05;
    return tint();
};

const icon = (color: string) => source.replaceAll(sourceColor, color);

/** The symbol with a lighter fill for dark color schemes. */
const adaptiveIcon = (color: string, dark: string) =>
    icon(color)
        .replaceAll(`fill="${color}"`, `class="symbol" fill="${color}"`)
        .replace(
            /(<svg[^>]*>)/,
            `$1<style>@media (prefers-color-scheme: dark){.symbol{fill:${dark}}}</style>`,
        );

const png = (svg: string, size: number) =>
    sharp(Buffer.from(svg), { density: 300 })
        .resize(size, size)
        .png()
        .toBuffer();

/** An ICO file with lossless PNG frames. */
const ico = (frames: { size: number; data: Buffer }[]) => {
    const directory = Buffer.alloc(6 + 16 * frames.length);
    directory.writeUInt16LE(1, 2);
    directory.writeUInt16LE(frames.length, 4);
    let offset = directory.length;
    frames.forEach(({ size, data }, index) => {
        const start = 6 + index * 16;
        directory[start] = directory[start + 1] = size;
        directory.writeUInt16LE(1, start + 4);
        directory.writeUInt16LE(32, start + 6);
        directory.writeUInt32LE(data.length, start + 8);
        directory.writeUInt32LE(offset, start + 12);
        offset += data.length;
    });
    return Buffer.concat([directory, ...frames.map(({ data }) => data)]);
};

/**
 * Replaces the starter's logo and favicons in `project` with the Sproutsite
 * symbol in the theme's primary color and points the logo's dark variant at
 * the lighter tint.
 */
export async function applyThemeBranding(project: string, theme: PaletteName) {
    const palette = palettes[theme];
    const color = palette.primary.color;
    const dark = darkTint(color, palette.brand.background);
    const branding = join(project, 'public', 'branding');
    const light = icon(color);
    writeFileSync(join(branding, 'logo.svg'), light);
    writeFileSync(join(branding, 'logo-on-dark.svg'), icon(dark));
    writeFileSync(join(branding, 'favicon.svg'), adaptiveIcon(color, dark));
    const frames = await Promise.all(
        [16, 32, 48].map(async (size) => ({
            size,
            data: await png(light, size),
        })),
    );
    writeFileSync(join(branding, 'favicon.ico'), ico(frames));
    writeFileSync(
        join(branding, 'apple-touch-icon.png'),
        await png(light, 180),
    );
    for (const size of [192, 512])
        writeFileSync(
            join(branding, `icon-${size}.png`),
            await png(light, size),
        );

    const sitePath = join(project, 'src', 'content', 'site.yaml');
    const site = parseDocument(readFileSync(sitePath, 'utf8'));
    if (site.getIn(['branding', 'logo', 'src']) !== '/branding/logo.svg')
        throw new Error(`${sitePath} must use /branding/logo.svg as its logo.`);
    site.setIn(['branding', 'logo', 'srcOnDark'], '/branding/logo-on-dark.svg');
    writeFileSync(sitePath, site.toString());
}
