import MapEmbed from '../../../src/themes/base/components/molecules/MapEmbed/MapEmbed.astro';

// Nothing is requested from the map service until “Load map” is clicked.
// The Google story shows the placeholder only, unless .env holds a key.
export default {
    title: 'Molecules/MapEmbed',
    component: MapEmbed,
    tags: ['autodocs'],
    parameters: { layout: 'padded', docs: { story: { height: '36rem' } } },
    args: {
        provider: 'openstreetmap',
        title: 'Ferncastle IT in Dresden',
        address: 'Altmarkt, 01067 Dresden',
        lat: 51.0504,
        lon: 13.7384,
        zoom: 16,
        aspect: 'landscape',
        privacyPolicy: '/privacy-policy/',
    },
    argTypes: {
        provider: {
            control: 'inline-radio',
            options: ['openstreetmap', 'google'],
            description:
                'Map service. Google Maps needs GOOGLE_MAPS_EMBED_KEY in .env.',
        },
        title: {
            control: 'text',
            description: 'What the map shows; names the loaded map.',
        },
        address: {
            control: 'text',
            description:
                'Shown on the placeholder; Google Maps also searches for it.',
        },
        lat: { control: 'number', description: 'Latitude of the marker.' },
        lon: { control: 'number', description: 'Longitude of the marker.' },
        zoom: {
            control: { type: 'number', min: 1, max: 19 },
            description: 'Zoom level from 1 (world) to 19 (building).',
        },
        aspect: {
            control: 'inline-radio',
            options: ['landscape', 'square', 'portrait'],
            description:
                'Format; landscape is 4:3 on phones and 16:9 from 48rem.',
        },
        privacyPolicy: {
            control: 'text',
            description: 'Website path of the privacy policy.',
        },
    },
};

export const OpenStreetMap = {};
export const Square = { args: { aspect: 'square', zoom: 15 } };
export const GoogleMaps = { args: { provider: 'google' } };
