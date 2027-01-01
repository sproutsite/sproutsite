import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openSync } from 'fontkit';
import sharp from 'sharp';

// Neutral example logos for the LogoStrip Showcase page. They use generic
// words instead of invented company names, so they cannot be mistaken for a
// real brand. Each logo is drawn here as vector geometry plus a Figtree
// wordmark converted to outlines (SIL Open Font License, see
// scripts/assets/figtree/) and saved as a transparent PNG, because MDX
// content imports raster images only.
// Run: node --import tsx scripts/generate-showcase-logos.ts
const output = new URL(
    '../src/content/pages/showcase/logo-strip/_assets/',
    import.meta.url,
);
await mkdir(output, { recursive: true });

const sourceFont = openSync(
    fileURLToPath(
        new URL('./assets/figtree/figtree-variable.ttf', import.meta.url),
    ),
);
if (!('layout' in sourceFont))
    throw new Error('Expected a single Figtree font.');
// The narrowed single font, usable inside functions.
const variableFont = sourceFont;

/** Outlined text starting at x on the baseline; returns paths and width. */
function word(
    text: string,
    weight: number,
    size: number,
    x: number,
    baseline: number,
    fill: string,
    trackingEm = 0,
): { paths: string; width: number } {
    const font = variableFont.getVariation({ wght: weight });
    const run = font.layout(text);
    const scale = size / font.unitsPerEm;
    const tracking = trackingEm * size;
    let cursor = 0;
    let paths = '';
    run.glyphs.forEach((glyph, index) => {
        const position = run.positions[index]!;
        paths += `<path transform="translate(${(x + cursor).toFixed(2)} ${baseline.toFixed(2)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${glyph.path.toSVG()}"/>`;
        cursor += position.xAdvance * scale + tracking;
    });
    return {
        paths: `<g fill="${fill}">${paths}</g>`,
        width: cursor - tracking,
    };
}

interface Logo {
    file: string;
    height: number;
    draw: () => { body: string; width: number };
}

const logos: Logo[] = [
    {
        // Round emblem beside a wordmark.
        file: 'logo-company.png',
        height: 100,
        draw: () => {
            const text = word('Company', 700, 56, 104, 70, '#1e3a5f');
            return {
                body: `<circle cx="44" cy="50" r="36" fill="#1e3a5f"/><circle cx="44" cy="50" r="16" fill="#ffffff"/><rect x="44" y="42" width="36" height="16" fill="#ffffff"/>${text.paths}`,
                width: 104 + text.width + 4,
            };
        },
    },
    {
        // Rounded square with a diagonal cut.
        file: 'logo-agency.png',
        height: 100,
        draw: () => {
            const text = word('Agency', 600, 54, 100, 69, '#0f766e');
            return {
                body: `<rect x="8" y="14" width="72" height="72" rx="16" fill="#0f766e"/><path d="M26 68 L62 32" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>${text.paths}`,
                width: 100 + text.width + 4,
            };
        },
    },
    {
        // Letter-spaced wordmark with an accent dot, no symbol.
        file: 'logo-studio.png',
        height: 100,
        draw: () => {
            const text = word('STUDIO', 800, 52, 4, 70, '#334155', 0.18);
            return {
                body: `${text.paths}<circle cx="${(4 + text.width + 18).toFixed(2)}" cy="62" r="9" fill="#b45309"/>`,
                width: 4 + text.width + 32,
            };
        },
    },
    {
        // Two chevrons beside a light wordmark.
        file: 'logo-partner.png',
        height: 100,
        draw: () => {
            const text = word('Partner', 500, 54, 104, 69, '#7c2d12');
            return {
                body: `<path d="M14 22 L42 50 L14 78" fill="none" stroke="#b45309" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 22 L76 50 L48 78" fill="none" stroke="#d97706" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>${text.paths}`,
                width: 104 + text.width + 4,
            };
        },
    },
    {
        // Stacked: hexagon above the wordmark, close to square.
        file: 'logo-network.png',
        height: 160,
        draw: () => {
            const text = word('Network', 700, 40, 0, 150, '#5b21b6');
            const center = text.width / 2;
            const hexagon = [0, 60, 120, 180, 240, 300]
                .map((angle) => {
                    const radians = ((angle - 90) * Math.PI) / 180;
                    return `${(center + 46 * Math.cos(radians)).toFixed(2)},${(56 + 46 * Math.sin(radians)).toFixed(2)}`;
                })
                .join(' ');
            return {
                body: `<polygon points="${hexagon}" fill="#5b21b6"/><circle cx="${center.toFixed(2)}" cy="56" r="14" fill="#ffffff"/>${text.paths}`,
                width: text.width + 2,
            };
        },
    },
    {
        // Three bars of rising height beside a bold wordmark.
        file: 'logo-brand.png',
        height: 100,
        draw: () => {
            const text = word('Brand', 800, 58, 88, 71, '#166534');
            return {
                body: `<rect x="8" y="50" width="16" height="36" rx="4" fill="#22c55e"/><rect x="32" y="32" width="16" height="54" rx="4" fill="#16a34a"/><rect x="56" y="14" width="16" height="72" rx="4" fill="#166534"/>${text.paths}`,
                width: 88 + text.width + 4,
            };
        },
    },
];

for (const logo of logos) {
    const { body, width } = logo.draw();
    const viewWidth = Math.ceil(width);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${viewWidth}" height="${logo.height}" viewBox="0 0 ${viewWidth} ${logo.height}">${body}</svg>`;
    // Rendered at twice the largest display height for sharp edges.
    await sharp(Buffer.from(svg), { density: 288 })
        .resize({ height: logo.height === 100 ? 224 : 256 })
        .png({ compressionLevel: 9 })
        .toFile(fileURLToPath(new URL(logo.file, output)));
}
console.log(`Wrote ${logos.length} example logos to ${fileURLToPath(output)}`);
