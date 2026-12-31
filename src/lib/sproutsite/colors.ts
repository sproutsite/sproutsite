/** CSS hexadecimal colors, including the optional alpha channel. */
export function isHexColor(value: unknown): value is `#${string}` {
    return (
        typeof value === 'string' &&
        /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(value)
    );
}

/** Relative luminance for opaque, validated sRGB hex colours (WCAG). */
function luminance(hex: string): number {
    const value =
        hex.length === 4
            ? [...hex.slice(1)].map((digit) => digit + digit).join('')
            : hex.slice(1);
    const channels = [0, 2, 4].map((offset) => {
        const channel =
            Number.parseInt(value.slice(offset, offset + 2), 16) / 255;
        return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return (
        channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722
    );
}

export function contrastRatio(first: string, second: string): number {
    const a = luminance(first);
    const b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * Whether dark or light text reads better on a validated hex surface: the
 * side with the higher contrast against black or white. Alpha is ignored.
 */
export function surfaceTone(hex: `#${string}`): 'light' | 'dark' {
    const digits = hex.slice(1);
    const opaque =
        digits.length <= 4
            ? `#${[...digits.slice(0, 3)].map((digit) => digit + digit).join('')}`
            : `#${digits.slice(0, 6)}`;
    return contrastRatio(opaque, '#000000') >= contrastRatio(opaque, '#ffffff')
        ? 'light'
        : 'dark';
}

function toLinear(channel: number): number {
    return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
}

function fromLinear(channel: number): number {
    const value =
        channel <= 0.0031308
            ? channel * 12.92
            : 1.055 * channel ** (1 / 2.4) - 0.055;
    return Math.min(1, Math.max(0, value));
}

/**
 * Mixes an opaque hex color with black in Oklab, like CSS
 * `color-mix(in oklab, <color> <share>, black)`. Black is the Oklab origin,
 * so the mix scales all three Oklab components by `share`.
 */
export function mixWithBlack(hex: string, share: number): string {
    const value =
        hex.length === 4
            ? [...hex.slice(1)].map((digit) => digit + digit).join('')
            : hex.slice(1);
    const [r, g, b] = [0, 2, 4].map((offset) =>
        toLinear(Number.parseInt(value.slice(offset, offset + 2), 16) / 255),
    ) as [number, number, number];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const [L, A, B] = [
        share * (0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s),
        share * (1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s),
        share * (0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s),
    ];
    const l3 = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m3 = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s3 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const rgb = [
        4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
        -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
        -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
    ];
    return (
        '#' +
        rgb
            .map((channel) =>
                Math.round(fromLinear(channel) * 255)
                    .toString(16)
                    .padStart(2, '0'),
            )
            .join('')
    );
}
