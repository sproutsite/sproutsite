import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';

/** Keys of embedded third-party services, read from the website's `.env`. */
export const googleMapsKeyVariable = 'GOOGLE_MAPS_EMBED_KEY';

const keyPattern = /^[A-Za-z0-9_-]{20,}$/;

/**
 * Internal switch for builds that only show components, such as the Storybook
 * build of the Sproutsite repository. Website builds never set it.
 */
export const serviceKeysVariable = 'SPROUTSITE_SERVICE_KEYS';

/** Whether a render must stop on a missing service key. */
export function requireServiceKeys(production: boolean): boolean {
    return production && process.env[serviceKeysVariable] !== 'optional';
}

/**
 * Reads the Google Maps Embed API key from `.env` only, like the operator
 * details, without reading or changing process.env.
 */
export function loadGoogleMapsKey(
    requireKey: boolean,
    root = process.cwd(),
): string | undefined {
    const file = resolve(root, '.env');
    const raw = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {};
    const value = raw[googleMapsKeyVariable]?.trim();
    if (value && keyPattern.test(value)) return value;
    if (!requireKey) return undefined;
    throw new Error(
        value
            ? `${googleMapsKeyVariable} in .env is not a valid API key. Copy the key of the Maps Embed API from the Google Cloud console.`
            : `MapEmbed provider="google" needs ${googleMapsKeyVariable} in .env. Create a key for the Maps Embed API in the Google Cloud console, restrict it to your domain, and add ${googleMapsKeyVariable}="…" to .env.`,
    );
}
