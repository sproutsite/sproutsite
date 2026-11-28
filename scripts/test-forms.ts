import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { formVariants, type FormVariant } from '../src/lib/sproutsite/forms.js';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';

const local = existsSync('.env') ? parseEnv(readFileSync('.env', 'utf8')) : {};
const key = process.env.CONTACT_TEST_KEY ?? local.CONTACT_TEST_KEY ?? '';
if (!/^[a-f0-9]{64}$/.test(key))
    throw new Error(
        'Set CONTACT_TEST_KEY in the private .env before testing the Showcase forms.',
    );

const site = loadSiteConfig();
const actions = new Map<FormVariant, string>();
for (const variant of formVariants) {
    const action = site.forms?.[variant];
    if (
        !action ||
        new URL(action, site.url).origin !== 'https://api.sproutsite.dev'
    )
        throw new Error(
            'The live smoke test only sends a test key to https://api.sproutsite.dev.',
        );
    actions.set(variant, action);
}

async function submit(
    variant: FormVariant,
    body: URLSearchParams | FormData,
    status: number,
) {
    body.set('test_key', key);
    body.set('locale', 'en');
    const response = await fetch(actions.get(variant)!, {
        method: 'POST',
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(15_000),
    });
    if (
        response.status !== status ||
        !response.headers.get('content-type')?.startsWith('text/html')
    )
        throw new Error(
            `${variant}: expected HTML with status ${status}, received ${response.status}.`,
        );
    return response.text();
}

await submit(
    'contact',
    new URLSearchParams({
        name: 'Sproutsite Showcase Test',
        email: 'visitor@example.test',
        message: 'Synthetic form smoke test.',
    }),
    200,
);
const image = new FormData();
const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/2ioAAAAASUVORK5CYII=',
    'base64',
);
image.set('image', new File([png], 'sample.png', { type: 'image/png' }));
const upload = await submit('image', image, 200);
if (!upload.includes('image/png'))
    throw new Error('The upload did not report the PNG format.');

const value = 'Synthetic Showcase test value';
const result = await submit('store', new URLSearchParams({ value }), 201);
const id = result.match(/<dd>([a-f0-9]{32})<\/dd>/)?.[1];
if (!id)
    throw new Error('The storage confirmation did not return a test value ID.');
const lookup = await submit('lookup', new URLSearchParams({ id }), 200);
if (!lookup.includes(value))
    throw new Error('The retrieved test value does not match.');

console.log('Showcase API verified: contact, image, save, and retrieve.');
