import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { openSync } from 'fontkit';
import sharp from 'sharp';

// The faceted four-module symbol is maintained as vector geometry here; every
// SVG and raster asset is derived from it. Figtree is licensed under the SIL
// Open Font License and stored in scripts/assets/figtree/; standalone SVG
// wordmarks contain outlines, so no font is loaded at runtime.
const theme = new URL('../src/themes/base/', import.meta.url);
const output = new URL('assets/branding/', theme);
await mkdir(output, { recursive: true });
const tokens = await readFile(
    new URL('styles/foundation/tokens.css', theme),
    'utf8',
);
function color(name: string): string {
    const value = tokens.match(
        new RegExp(`--color-brand-${name}:\\s*(#[a-f0-9]{6})`, 'i'),
    )?.[1];
    if (!value) throw new Error(`Missing brand token: ${name}`);
    return value;
}
const navy = color('navy');
const white = color('white');
const aqua = color('aqua');
const amber = color('amber');
const leaf = color('leaf');

// The symbol follows the final design reference “03 – Aufstieg”. Each module
// keeps its source shape and is scaled about its corner at the central cross:
// amber 80 %, leaf 115 % (on top of its own 110 %), navy 90 %, aqua 100 %.
// The inner gaps stay 6 + 2 × spread units wide. Arcs from the outer lower
// corner to the outer upper corner (9 to 12 o'clock) split light and shadow.
const spread = 4;
const gapWidth = 6 + 2 * spread;
// Lockups size and place the wordmark from the earlier square symbol, so the
// wordmark itself is unchanged.
const nominalSize = 227 + 2 * spread;
interface SymbolModule {
    path: string;
    gradient: readonly [number, number, number, number];
    stops: readonly [string, string];
    /** Corner at the central cross, the fixed point of the scaling. */
    anchor: readonly [number, number];
    /** Offset of the anchor from the amber anchor. */
    place: readonly [number, number];
    scale: number;
    /** Source bounds after the module's own transform. */
    bounds: readonly [number, number, number, number];
    flat: string;
    facets: readonly (readonly [string, string, number])[];
    transform?: string;
}
const arc = (x0: number, y0: number, x1: number, y1: number, radius: number) =>
    `M${x0},${y0} A${radius},${radius} 0 0 1 ${x1},${y1}`;
const modules: Record<'amber' | 'leaf' | 'navy' | 'aqua', SymbolModule> = {
    amber: {
        path: 'M 40,0 H 88 A 12,12 0 0 1 100,12 V 88 A 12,12 0 0 1 88,100 H 12 A 12,12 0 0 1 0,88 V 40 A 40,40 0 0 1 40,0 Z',
        gradient: [0, 0, 100, 100],
        stops: [color('amber-light'), amber],
        anchor: [100, 100],
        place: [0, 0],
        scale: 0.8,
        bounds: [0, 0, 100, 100],
        flat: amber,
        facets: [
            [`${arc(0, 100, 100, 0, 407.206566)} L0,0 Z`, white, 0.12],
            [`${arc(0, 100, 100, 0, 407.206566)} L100,100 Z`, '#b87817', 0.13],
        ],
    },
    leaf: {
        path: 'M 106,88 V 56 C 106,14 159,-10 216,-10 C 216,47 192,100 150,100 H 118 A 12,12 0 0 1 106,88 Z',
        gradient: [106, 100, 216, -10],
        stops: [color('leaf-light'), leaf],
        anchor: [106, 100],
        place: [gapWidth, 0],
        scale: 1.15,
        bounds: [106, -21, 227, 100],
        flat: leaf,
        facets: [
            [`${arc(106, 100, 216, -10, 447.927223)} L106,-10 Z`, white, 0.12],
            [
                `${arc(106, 100, 216, -10, 447.927223)} L216,100 Z`,
                '#174d12',
                0.1,
            ],
        ],
        transform: 'translate(106 100) scale(1.1) translate(-106 -100)',
    },
    navy: {
        path: 'M 40,106 H 88 A 12,12 0 0 1 100,118 V 166 A 40,40 0 0 1 60,206 H 12 A 12,12 0 0 1 0,194 V 146 A 40,40 0 0 1 40,106 Z',
        gradient: [0, 106, 100, 206],
        stops: [navy, navy],
        anchor: [100, 106],
        place: [0, gapWidth],
        scale: 0.9,
        bounds: [0, 106, 100, 206],
        flat: navy,
        facets: [
            [`${arc(0, 206, 100, 106, 407.206566)} L0,106 Z`, white, 0.09],
            [
                `${arc(0, 206, 100, 106, 407.206566)} L100,206 Z`,
                '#061427',
                0.13,
            ],
        ],
    },
    aqua: {
        path: 'M 118,106 H 194 A 12,12 0 0 1 206,118 V 166 A 40,40 0 0 1 166,206 H 118 A 12,12 0 0 1 106,194 V 118 A 12,12 0 0 1 118,106 Z',
        gradient: [106, 106, 206, 206],
        stops: [aqua, aqua],
        anchor: [106, 106],
        place: [gapWidth, gapWidth],
        scale: 1,
        bounds: [106, 106, 206, 206],
        flat: aqua,
        facets: [
            [`${arc(106, 206, 206, 106, 407.206566)} L106,106 Z`, white, 0.08],
            [
                `${arc(106, 206, 206, 106, 407.206566)} L206,206 Z`,
                '#087f91',
                0.13,
            ],
        ],
    },
};
// Outer bounds of the scaled modules, relative to the amber anchor.
const extent = Object.values(modules).reduce(
    (box, { anchor, place, scale, bounds }) => {
        const x0 = place[0] + (bounds[0] - anchor[0]) * scale;
        const y0 = place[1] + (bounds[1] - anchor[1]) * scale;
        const x1 = place[0] + (bounds[2] - anchor[0]) * scale;
        const y1 = place[1] + (bounds[3] - anchor[1]) * scale;
        return [
            Math.min(box[0], x0),
            Math.min(box[1], y0),
            Math.max(box[2], x1),
            Math.max(box[3], y1),
        ];
    },
    [Infinity, Infinity, -Infinity, -Infinity],
);
const round = (value: number) => Number(value.toFixed(3));
/** Width and height of the symbol's outer bounds. */
const symbolWidth = round(extent[2] - extent[0]);
const symbolHeight = round(extent[3] - extent[1]);
/** Side of a square that holds the symbol centered by its outer bounds. */
const symbolSquare = Math.ceil(Math.max(symbolWidth, symbolHeight));

type SymbolStyle = 'color' | 'dark' | 'flat' | { mono: string };
// On dark backgrounds the navy module turns blue so all four stay visible.
const darkNavyStops = [color('navy-light'), '#16375f'] as const;

/**
 * The symbol with its outer bounds starting at 0,0. `flat` draws solid token
 * colors without gradients and facets, for favicons up to 32 px; its navy
 * module carries the class ss-navy for a dark-mode override.
 */
function symbol(style: SymbolStyle): string {
    const parts = Object.entries(modules).map(([name, module]) => {
        const own = module.transform ? ` transform="${module.transform}"` : '';
        const [ax, ay] = module.anchor;
        const place = (markup: string) =>
            `<g transform="translate(${module.place[0]} ${module.place[1]}) scale(${module.scale}) translate(${-ax} ${-ay})">${markup}</g>`;
        if (typeof style === 'object')
            return place(
                `<path${own} fill="${style.mono}" d="${module.path}"/>`,
            );
        if (style === 'flat')
            return place(
                `<path${own}${name === 'navy' ? ' class="ss-navy"' : ''} fill="${module.flat}" d="${module.path}"/>`,
            );
        const id = `ss-${name}`;
        const stops =
            style === 'dark' && name === 'navy' ? darkNavyStops : module.stops;
        const [x1, y1, x2, y2] = module.gradient;
        return place(
            `<g${own}><defs><linearGradient id="${id}-fill" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient><clipPath id="${id}-clip"><path d="${module.path}"/></clipPath></defs><path fill="url(#${id}-fill)" d="${module.path}"/><g clip-path="url(#${id}-clip)">${module.facets.map(([d, fill, opacity]) => `<path d="${d}" fill="${fill}" opacity="${opacity.toFixed(2)}"/>`).join('')}</g></g>`,
        );
    });
    return `<g transform="translate(${round(-extent[0])} ${round(-extent[1])})">${parts.join('')}</g>`;
}

/** The symbol centered by its outer bounds in a square of `symbolSquare`. */
function centeredSymbol(style: SymbolStyle): string {
    return `<g transform="translate(${round((symbolSquare - symbolWidth) / 2)} ${round((symbolSquare - symbolHeight) / 2)})">${symbol(style)}</g>`;
}

const sourceFont = openSync(
    fileURLToPath(
        new URL('./assets/figtree/figtree-variable.ttf', import.meta.url),
    ),
);
if (!('layout' in sourceFont))
    throw new Error('Expected a single Figtree font.');
const font = sourceFont.getVariation({ wght: 800 });
const capHeight = font.capHeight / font.unitsPerEm;

/** Outlined “Sproutsite” with its two-color split after “Sprout”. */
function wordmark(
    size: number,
    x: number,
    baseline: number,
    sprout: string,
    site: string,
    text = 'Sproutsite',
    split = 6,
    trackingEm = -0.012,
): { paths: string; width: number; ascent: number; descent: number } {
    const run = font.layout(text);
    const scale = size / font.unitsPerEm;
    const tracking = trackingEm * size;
    let cursor = 0;
    const groups: [string, string][] = [
        [sprout, ''],
        [site, ''],
    ];
    run.glyphs.forEach((glyph, index) => {
        const position = run.positions[index]!;
        const group = groups[index >= split ? 1 : 0]!;
        group[1] += `<path transform="translate(${(x + cursor + position.xOffset * scale).toFixed(2)} ${(baseline - position.yOffset * scale).toFixed(2)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${glyph.path.toSVG()}"/>`;
        cursor += position.xAdvance * scale + tracking;
    });
    return {
        paths: groups
            .filter(([, paths]) => paths)
            .map(([fill, paths]) => `<g fill="${fill}">${paths}</g>`)
            .join(''),
        width: cursor - tracking,
        // Actual outline extent above and below the baseline; the dot of the
        // “i” and the “t” rise above the cap height.
        ascent: Math.max(...run.glyphs.map((glyph) => glyph.bbox.maxY)) * scale,
        descent:
            -Math.min(...run.glyphs.map((glyph) => glyph.bbox.minY)) * scale,
    };
}

function svg(
    body: string,
    width: number,
    height: number,
    label = 'Sproutsite',
): string {
    const w = Math.ceil(width);
    const h = Math.ceil(height);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>\n`;
}

interface Colorway {
    sprout: string;
    site: string;
    symbol: SymbolStyle;
}
type Layout = 'horizontal' | 'stacked' | 'symbol' | 'wordmark';

/**
 * Symbol and wordmark side by side. The wordmark keeps the size and the gap
 * of the earlier square symbol, starts after the symbol's outer bounds and
 * is centered on their height, as in the design reference.
 */
function horizontalLockup(colors: Colorway): {
    body: string;
    width: number;
    height: number;
} {
    // The cap height is half the nominal symbol size.
    const size = (nominalSize * 0.5) / capHeight;
    const baseline = symbolHeight / 2 + (size * capHeight) / 2;
    const gap = nominalSize * 0.17;
    const word = wordmark(
        size,
        symbolWidth + gap,
        baseline,
        colors.sprout,
        colors.site,
    );
    return {
        body: `${symbol(colors.symbol)}${word.paths}`,
        width: symbolWidth + gap + word.width,
        height: symbolHeight,
    };
}

/** Lockups keep tight bounds; spacing around them is up to the placement. */
function logo(layout: Layout, colors: Colorway): string {
    if (layout === 'symbol')
        return svg(centeredSymbol(colors.symbol), symbolSquare, symbolSquare);
    if (layout === 'horizontal') {
        const lockup = horizontalLockup(colors);
        return svg(lockup.body, lockup.width, lockup.height);
    }
    if (layout === 'wordmark') {
        const size = 200;
        const probe = wordmark(size, 0, 0, colors.sprout, colors.site);
        const word = wordmark(
            size,
            0,
            probe.ascent,
            colors.sprout,
            colors.site,
        );
        return svg(word.paths, word.width, probe.ascent + probe.descent);
    }
    // Stacked: the wordmark is about 2.2 nominal symbol widths wide below the
    // symbol, which is centered by its outer bounds.
    const probe = wordmark(100, 0, 0, colors.sprout, colors.site);
    const size = (100 * nominalSize * 2.2) / probe.width;
    const width = probe.width * (size / 100);
    const gap = nominalSize * 0.16;
    const baseline = symbolHeight + gap + size * capHeight;
    const word = wordmark(size, 0, baseline, colors.sprout, colors.site);
    return svg(
        `<g transform="translate(${round((width - symbolWidth) / 2)} 0)">${symbol(colors.symbol)}</g>${word.paths}`,
        width,
        baseline + word.descent,
    );
}

const colorways = {
    light: { sprout: navy, site: aqua, symbol: 'color' },
    dark: { sprout: white, site: aqua, symbol: 'dark' },
    'green-light': { sprout: navy, site: leaf, symbol: 'color' },
    'green-dark': { sprout: white, site: leaf, symbol: 'dark' },
    'amber-light': { sprout: navy, site: amber, symbol: 'color' },
    'amber-dark': { sprout: white, site: amber, symbol: 'dark' },
    'single-light': { sprout: navy, site: navy, symbol: 'color' },
    'single-dark': { sprout: white, site: white, symbol: 'dark' },
    'mono-navy': { sprout: navy, site: navy, symbol: { mono: navy } },
    'mono-white': { sprout: white, site: white, symbol: { mono: white } },
} satisfies Record<string, Colorway>;
const currentColor: Colorway = {
    sprout: 'currentColor',
    site: 'currentColor',
    symbol: { mono: 'currentColor' },
};

function tile(background: string, style: SymbolStyle, radius = 0.17): string {
    const size = 320;
    const inner = size * 0.7;
    const offset = (size - inner) / 2;
    return svg(
        `<rect width="${size}" height="${size}" rx="${size * radius}" fill="${background}"/><g transform="translate(${offset} ${offset}) scale(${round(inner / symbolSquare)})">${centeredSymbol(style)}</g>`,
        size,
        size,
    );
}

// Theme assets shipped in the npm package.
// Favicons up to 32 px and favicon.svg use the flat symbol in the base token
// colors; the SVG switches navy to the lighter navy on dark browser chrome.
// From 48 px, raster favicons use the full faceted symbol. Both fill the
// square edge to edge, centered by the symbol's outer bounds.
const small = svg(
    `<style>@media (prefers-color-scheme: dark){.ss-navy{fill:${color('navy-light')}}}</style>${centeredSymbol('flat')}`,
    symbolSquare,
    symbolSquare,
);
const full = svg(centeredSymbol('color'), symbolSquare, symbolSquare);

/**
 * The flat symbol drawn in pixel units with the central cross on the pixel
 * grid. At 16 px the gaps are only about 0.9 px wide and would blur; here
 * every module keeps its size and moves by at most half a pixel, so that its
 * inner edges meet whole pixels and both gaps are exactly `gap` pixels wide.
 */
function pixelSymbol(px: number, gap: number): string {
    const k = px / symbolSquare;
    const x = (value: number) =>
        (value - extent[0] + (symbolSquare - symbolWidth) / 2) * k;
    const y = (value: number) =>
        (value - extent[1] + (symbolSquare - symbolHeight) / 2) * k;
    // Inner edges of the left and the top modules, rounded to whole pixels.
    const left = Math.round(x(0));
    const top = Math.round(y(0));
    const parts = Object.entries(modules).map(([name, module]) => {
        const [ax, ay] = module.anchor;
        const tx = module.place[0] > 0 ? left + gap : left;
        const ty = module.place[1] > 0 ? top + gap : top;
        const own = module.transform ? ` transform="${module.transform}"` : '';
        return `<g transform="translate(${tx} ${ty}) scale(${round(k * module.scale)}) translate(${-ax} ${-ay})"><path${own}${name === 'navy' ? ' class="ss-navy"' : ''} fill="${module.flat}" d="${module.path}"/></g>`;
    });
    return svg(parts.join(''), px, px);
}
const pixelFavicons: Partial<Record<number, string>> = {
    16: pixelSymbol(16, 1),
};
const files: Record<string, string> = {
    'logo.svg': logo('horizontal', colorways.light),
    'logo-dark.svg': logo('horizontal', colorways.dark),
    'logo-monochrome.svg': logo('horizontal', currentColor),
    'icon.svg': logo('symbol', colorways.light),
    'icon-dark.svg': logo('symbol', colorways.dark),
    'icon-monochrome.svg': logo('symbol', currentColor),
    'favicon.svg': small,
};
for (const [name, content] of Object.entries(files))
    await writeFile(new URL(name, output), content);
const faviconPngs: Buffer[] = [];
for (const size of [16, 32, 48]) {
    const png = await sharp(
        Buffer.from(pixelFavicons[size] ?? (size < 48 ? small : full)),
        { density: 300 },
    )
        .resize(size, size)
        .png()
        .toBuffer();
    faviconPngs.push(png);
    await writeFile(new URL(`favicon-${size}x${size}.png`, output), png);
}
// ICO directories can contain lossless PNG frames; keep native 16/32/48 sizes.
const directory = Buffer.alloc(6 + 16 * faviconPngs.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(faviconPngs.length, 4);
let offset = directory.length;
faviconPngs.forEach((png, index) => {
    const start = 6 + index * 16;
    directory[start] = directory[start + 1] = [16, 32, 48][index]!;
    directory.writeUInt16LE(1, start + 4);
    directory.writeUInt16LE(32, start + 6);
    directory.writeUInt32LE(png.length, start + 8);
    directory.writeUInt32LE(offset, start + 12);
    offset += png.length;
});
await writeFile(
    new URL('favicon.ico', output),
    Buffer.concat([directory, ...faviconPngs]),
);
const appTile = tile(navy, 'dark');
for (const size of [180, 192, 512])
    await sharp(Buffer.from(appTile), { density: 300 })
        .resize(size, size)
        .png()
        .toFile(
            fileURLToPath(
                new URL(
                    size === 180
                        ? 'apple-touch-icon.png'
                        : `icon-${size}x${size}.png`,
                    output,
                ),
            ),
        );

/** Navy card with the dark lockup and the claim, for link previews. */
function socialCard(width: number, height: number): string {
    // The wordmark keeps its earlier size; the symbol is as tall as designed.
    const scale = 150 / nominalSize;
    const lockup = horizontalLockup(colorways.dark);
    const lockupWidth = lockup.width * scale;
    const lockupHeight = lockup.height * scale;
    const claim = wordmark(
        24,
        0,
        0,
        '#c7d2e0',
        '#c7d2e0',
        'THE AGENT-FIRST STATIC CMS',
        99,
        0.16,
    );
    const x = (width - lockupWidth) / 2;
    const y = (height - lockupHeight - 70) / 2;
    return svg(
        `<rect width="${width}" height="${height}" fill="${navy}"/><g transform="translate(${x} ${y}) scale(${scale})">${lockup.body}</g><g transform="translate(${(width - claim.width) / 2} ${y + lockupHeight + 70})">${claim.paths}</g>`,
        width,
        height,
    );
}
await sharp(Buffer.from(socialCard(1200, 630)))
    .png()
    .toFile(fileURLToPath(new URL('social-card.png', output)));
// GitHub's social preview for the repositories uses 1280 × 640. The file is
// uploaded manually and is not part of the npm package.
await sharp(Buffer.from(socialCard(1280, 640)))
    .png()
    .toFile(
        fileURLToPath(
            new URL(
                '../docs/assets/github-social-preview.png',
                import.meta.url,
            ),
        ),
    );

// The demo uses the same public paths and configuration as consumer websites.
const demoOutput = new URL('../public/branding/', import.meta.url);
await mkdir(demoOutput, { recursive: true });
for (const [source, destination] of [
    ['logo.svg', 'logo.svg'],
    ['logo-dark.svg', 'logo-light.svg'],
    ['favicon.svg', 'favicon.svg'],
    ['favicon.ico', 'favicon.ico'],
    ['apple-touch-icon.png', 'apple-touch-icon.png'],
    ['icon-192x192.png', 'icon-192.png'],
    ['icon-512x512.png', 'icon-512.png'],
    ['social-card.png', 'sharing-image.png'],
] as const)
    await copyFile(new URL(source, output), new URL(destination, demoOutput));

// Downloads for the sproutsite.dev “Logos & downloads” page. Each variant is
// offered as SVG and as a transparent PNG; the page previews show it on the
// background it is made for.
const downloads = new URL('../public/brand/', import.meta.url);
const previews = new URL(
    '../src/content/pages/logos/_assets/',
    import.meta.url,
);
await mkdir(downloads, { recursive: true });
await mkdir(previews, { recursive: true });
type Variant = [name: string, markup: string, background: 'light' | 'dark'];
const variants: Variant[] = [];
for (const layout of ['horizontal', 'stacked'] as const)
    for (const name of ['light', 'dark', 'mono-navy', 'mono-white'] as const)
        variants.push([
            `sproutsite-logo-${layout}-${name}`,
            logo(layout, colorways[name]),
            name.endsWith('dark') || name.endsWith('white') ? 'dark' : 'light',
        ]);
for (const name of [
    'green-light',
    'green-dark',
    'amber-light',
    'amber-dark',
    'single-light',
    'single-dark',
] as const)
    variants.push([
        `sproutsite-logo-horizontal-${name}`,
        logo('horizontal', colorways[name]),
        name.endsWith('dark') ? 'dark' : 'light',
    ]);
for (const name of ['light', 'dark', 'mono-navy', 'mono-white'] as const)
    variants.push([
        `sproutsite-symbol-${name}`,
        logo('symbol', colorways[name]),
        name.endsWith('dark') || name.endsWith('white') ? 'dark' : 'light',
    ]);
for (const name of ['light', 'dark'] as const)
    variants.push([
        `sproutsite-wordmark-${name}`,
        logo('wordmark', colorways[name]),
        name,
    ]);
variants.push(
    ['sproutsite-app-icon-light', tile(white, 'color'), 'light'],
    ['sproutsite-app-icon-dark', tile(navy, 'dark'), 'dark'],
);
const backgrounds = { light: '#f5f7fa', dark: navy };
for (const [name, markup, background] of variants) {
    await writeFile(new URL(`${name}.svg`, downloads), markup);
    const image = sharp(Buffer.from(markup), { density: 600 });
    const { width = 1, height = 1 } = await image.metadata();
    // Long side 2048 px for lockups, 1024 px for square marks.
    const square = Math.abs(width - height) < 2;
    const target = square ? 1024 : 2048;
    await image
        .resize(width >= height ? { width: target } : { height: target })
        .png()
        .toFile(fileURLToPath(new URL(`${name}.png`, downloads)));
    // 16:9 previews keep every card in a row equally tall.
    const preview = { width: 960, height: 540 };
    const scale = Math.min(
        (preview.width * 0.72) / width,
        (preview.height * (square ? 0.62 : 0.5)) / height,
    );
    const logoPng = await sharp(Buffer.from(markup), { density: 600 })
        .resize({
            width: Math.round(width * scale),
            height: Math.round(height * scale),
        })
        .png()
        .toBuffer();
    await sharp({
        create: {
            ...preview,
            channels: 4,
            background: backgrounds[background],
        },
    })
        .composite([{ input: logoPng, gravity: 'center' }])
        .png()
        .toFile(fileURLToPath(new URL(`${name}.png`, previews)));
}
// The README shows one banner in every color mode: a light lockup would vanish
// on GitHub's dark theme, a dark one on its light theme, and <picture> follows
// the system setting rather than GitHub's.
function readmeBanner(width: number, height: number): string {
    const lockup = horizontalLockup(colorways.dark);
    const scale = (height * 0.46) / lockup.height;
    const x = (width - lockup.width * scale) / 2;
    const y = (height - lockup.height * scale) / 2;
    return svg(
        `<rect width="${width}" height="${height}" rx="${round(height * 0.09)}" fill="${navy}"/><g transform="translate(${round(x)} ${round(y)}) scale(${round(scale)})">${lockup.body}</g>`,
        width,
        height,
    );
}
await writeFile(
    new URL('sproutsite-readme-banner.svg', downloads),
    readmeBanner(1280, 320),
);

// The sproutsite.dev homepage hero shows the symbol before its title.
await writeFile(
    new URL('../src/styles/images/sproutsite-symbol-dark.svg', import.meta.url),
    logo('symbol', colorways.dark),
);
console.log(
    `Generated Sproutsite logos, favicons, app icons, social cards and ${variants.length} download variants.`,
);
