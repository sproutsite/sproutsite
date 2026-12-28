import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
    mapEmbedUrl,
    mapLocationError,
    mapOpenUrl,
} from '../src/lib/sproutsite/maps.js';
import {
    loadGoogleMapsKey,
    requireServiceKeys,
    serviceKeysVariable,
} from '../src/lib/sproutsite/service-keys.js';
import { validateSproutsiteContent } from '../src/lib/sproutsite/validation.js';

function withPage(run: (validate: (body: string) => void) => void) {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-map-'));
    try {
        writeFileSync(
            join(directory, 'page.yaml'),
            'title: Map\ndescription: Examples\n',
        );
        copyFileSync(
            'src/content/pages/showcase/_assets/cards.png',
            join(directory, 'preview.png'),
        );
        run((body) => {
            writeFileSync(
                join(directory, '01-example.mdx'),
                `import preview from './preview.png';\nimport { MapEmbed } from 'sproutsite/components';\n\n## Directions\n\n${body}\n`,
            );
            validateSproutsiteContent(directory);
        });
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
}

test('validates MapEmbed options', () => {
    withPage((validate) => {
        for (const body of [
            '<MapEmbed provider="openstreetmap" title="Office" lat={51.0504} lon={13.7373} />',
            '<MapEmbed provider="openstreetmap" title="Office" address="Main Street 1" lat={-33.9} lon={-70.6} zoom={12} aspect="square" image={preview} privacyPolicy="/privacy-policy/" />',
            '<MapEmbed provider="google" title="Office" address="Main Street 1, Dresden" />',
            '<MapEmbed provider="google" title="Office" lat={51.05} lon={13.73} aspect="portrait" />',
        ])
            validate(body);
        for (const body of [
            '<MapEmbed title="Office" lat={51} lon={13} />',
            '<MapEmbed provider="bing" title="Office" lat={51} lon={13} />',
            '<MapEmbed provider="openstreetmap" lat={51} lon={13} />',
            '<MapEmbed provider="openstreetmap" title="" lat={51} lon={13} />',
            '<MapEmbed provider="openstreetmap" title="Office" address="Main Street 1" />',
            '<MapEmbed provider="google" title="Office" />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={91} lon={13} />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={181} />',
            '<MapEmbed provider="openstreetmap" title="Office" lat="51" lon="13" />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={13} zoom={20} />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={13} zoom={2.5} />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={13} aspect="wide" />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={13} image="/map.png" />',
            '<MapEmbed provider="openstreetmap" title="Office" lat={51} lon={13} privacyPolicy="https://example.com/" />',
            '<MapEmbed provider="google" title="Office" address="" />',
            '<MapEmbed provider="google" title="Office" address="Main Street 1" key="abc" />',
            '<MapEmbed provider="google" title="Office" address="Main Street 1">\n    Text\n</MapEmbed>',
        ])
            assert.throws(() => validate(body), /MapEmbed/, body);
    });
});

test('builds map addresses without contacting a provider', () => {
    const location = { lat: 51.0504, lon: 13.7373, zoom: 16 };
    const osm = new URL(
        mapEmbedUrl('openstreetmap', location, { language: 'de' }),
    );
    assert.equal(osm.origin, 'https://www.openstreetmap.org');
    assert.equal(osm.searchParams.get('marker'), '51.0504,13.7373');
    const [west, south, east, north] = (osm.searchParams.get('bbox') ?? '')
        .split(',')
        .map(Number);
    assert.ok(west < 13.7373 && east > 13.7373);
    assert.ok(south < 51.0504 && north > 51.0504);
    assert.equal(
        mapOpenUrl('openstreetmap', location),
        'https://www.openstreetmap.org/?mlat=51.0504&mlon=13.7373#map=16/51.0504/13.7373',
    );

    const google = new URL(
        mapEmbedUrl(
            'google',
            { address: 'Main Street 1, Dresden', zoom: 15 },
            { key: 'a'.repeat(39), language: 'en' },
        ),
    );
    assert.equal(google.pathname, '/maps/embed/v1/place');
    assert.equal(google.searchParams.get('q'), 'Main Street 1, Dresden');
    assert.equal(google.searchParams.get('zoom'), '15');
    assert.equal(google.searchParams.get('language'), 'en');
    assert.equal(
        new URL(
            mapOpenUrl('google', { lat: 1, lon: 2, zoom: 16 }),
        ).searchParams.get('query'),
        '1,2',
    );

    assert.match(
        mapLocationError('openstreetmap', { address: 'Main', zoom: 16 }) ?? '',
        /needs lat and lon/,
    );
    assert.equal(
        mapLocationError('google', { address: 'Main', zoom: 16 }),
        undefined,
    );
});

test('reads the Google Maps key from .env only when needed', () => {
    const directory = mkdtempSync(join(tmpdir(), 'sproutsite-map-key-'));
    try {
        assert.equal(loadGoogleMapsKey(false, directory), undefined);
        assert.throws(
            () => loadGoogleMapsKey(true, directory),
            /GOOGLE_MAPS_EMBED_KEY in \.env/,
        );
        writeFileSync(
            join(directory, '.env'),
            'GOOGLE_MAPS_EMBED_KEY="short"\n',
        );
        assert.throws(() => loadGoogleMapsKey(true, directory), /not a valid/);
        const key = `AIza${'x'.repeat(35)}`;
        writeFileSync(
            join(directory, '.env'),
            `GOOGLE_MAPS_EMBED_KEY="${key}"\n`,
        );
        assert.equal(loadGoogleMapsKey(true, directory), key);
    } finally {
        rmSync(directory, { recursive: true, force: true });
    }
});

test('service keys are required in production unless a component-only build opts out', () => {
    const previous = process.env[serviceKeysVariable];
    try {
        delete process.env[serviceKeysVariable];
        assert.equal(requireServiceKeys(false), false);
        assert.equal(requireServiceKeys(true), true);
        process.env[serviceKeysVariable] = 'warn';
        assert.equal(requireServiceKeys(true), true);
        process.env[serviceKeysVariable] = 'optional';
        assert.equal(requireServiceKeys(true), false);
    } finally {
        if (previous === undefined) delete process.env[serviceKeysVariable];
        else process.env[serviceKeysVariable] = previous;
    }
});
