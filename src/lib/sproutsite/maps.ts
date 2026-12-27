/** Map providers supported by MapEmbed, with the data needed for consent. */
export const mapProviders = {
    openstreetmap: {
        service: 'openstreetmap',
        name: 'OpenStreetMap',
        recipient: 'OpenStreetMap Foundation',
    },
    google: {
        service: 'google-maps',
        name: 'Google Maps',
        recipient: 'Google',
    },
} as const;

export type MapProvider = keyof typeof mapProviders;

export interface MapLocation {
    lat?: number;
    lon?: number;
    address?: string;
    zoom: number;
}

const round = (value: number) => Number(value.toFixed(6));

/** Checks the location props and returns an error message, if any. */
export function mapLocationError(
    provider: MapProvider,
    { lat, lon, address, zoom }: MapLocation,
): string | undefined {
    if ((lat === undefined) !== (lon === undefined))
        return 'MapEmbed needs both lat and lon, or neither.';
    if (lat !== undefined && !(Number.isFinite(lat) && lat >= -85 && lat <= 85))
        return 'MapEmbed lat must be a number from -85 to 85.';
    if (
        lon !== undefined &&
        !(Number.isFinite(lon) && lon >= -180 && lon <= 180)
    )
        return 'MapEmbed lon must be a number from -180 to 180.';
    if (address !== undefined && !address.trim())
        return 'MapEmbed address must not be empty.';
    if (!Number.isInteger(zoom) || zoom < 1 || zoom > 19)
        return 'MapEmbed zoom must be a whole number from 1 to 19.';
    if (provider === 'openstreetmap' && lat === undefined)
        return 'MapEmbed provider="openstreetmap" needs lat and lon.';
    if (provider === 'google' && lat === undefined && address === undefined)
        return 'MapEmbed provider="google" needs an address or lat and lon.';
}

/** Address of the interactive map, loaded only after consent. */
export function mapEmbedUrl(
    provider: MapProvider,
    { lat, lon, address, zoom }: MapLocation,
    options: { key?: string; language: string },
): string {
    if (provider === 'google') {
        const url = new URL('https://www.google.com/maps/embed/v1/place');
        url.searchParams.set('key', options.key ?? '');
        url.searchParams.set('q', address ?? `${lat},${lon}`);
        if (address !== undefined && lat !== undefined)
            url.searchParams.set('center', `${lat},${lon}`);
        url.searchParams.set('zoom', String(zoom));
        url.searchParams.set('language', options.language);
        return url.href;
    }
    // A bounding box about three tiles wide around the marker.
    const halfLon = (360 / 2 ** zoom) * 1.5;
    const halfLat = halfLon * Math.cos(((lat ?? 0) * Math.PI) / 180) * 0.6;
    const url = new URL('https://www.openstreetmap.org/export/embed.html');
    url.searchParams.set(
        'bbox',
        [
            round((lon ?? 0) - halfLon),
            round((lat ?? 0) - halfLat),
            round((lon ?? 0) + halfLon),
            round((lat ?? 0) + halfLat),
        ].join(','),
    );
    url.searchParams.set('layer', 'mapnik');
    url.searchParams.set('marker', `${lat},${lon}`);
    return url.href;
}

/** Link that opens the location on the provider's website, without consent. */
export function mapOpenUrl(
    provider: MapProvider,
    { lat, lon, address, zoom }: MapLocation,
): string {
    if (provider === 'google') {
        const url = new URL('https://www.google.com/maps/search/');
        url.searchParams.set('api', '1');
        url.searchParams.set('query', address ?? `${lat},${lon}`);
        return url.href;
    }
    const url = new URL('https://www.openstreetmap.org/');
    url.searchParams.set('mlat', String(lat));
    url.searchParams.set('mlon', String(lon));
    url.hash = `map=${zoom}/${lat}/${lon}`;
    return url.href;
}
