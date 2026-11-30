import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { parseEnv } from 'node:util';
import { formVariants } from '../../src/lib/sproutsite/forms.js';
import type { SiteConfig } from '../../src/lib/sproutsite/types.js';
import { withBase } from '../../src/lib/sproutsite/urls.js';

const upstream = 'https://api.sproutsite.dev';
const responsePolicy =
    "sandbox; default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

export async function readFormTestKey(): Promise<string | undefined> {
    const local = await readFile('.env', 'utf8').catch(
        (error: NodeJS.ErrnoException) => {
            if (error.code === 'ENOENT') return '';
            throw error;
        },
    );
    const key =
        process.env.CONTACT_TEST_KEY ?? parseEnv(local).CONTACT_TEST_KEY;
    return key && /^[a-f0-9]{64}$/.test(key) ? key : undefined;
}

export function showcaseFormProxy(site: SiteConfig, local: boolean) {
    const actions = new Map(
        formVariants.map((variant) => [
            withBase('/_showcase/forms/' + variant, site.base),
            { variant, action: site.forms?.[variant] },
        ]),
    );
    return (
        request: IncomingMessage,
        response: ServerResponse,
        next: () => void,
    ) => {
        const endpoint = actions.get(request.url ?? '');
        if (!endpoint) return next();

        function reply(
            status: number,
            message: string,
            type = 'text/plain; charset=utf-8',
        ) {
            response
                .writeHead(status, {
                    'Content-Type': type,
                    'Content-Security-Policy': responsePolicy,
                    'Cache-Control': 'no-store',
                    'X-Content-Type-Options': 'nosniff',
                })
                .end(message);
        }

        async function submit() {
            if (request.method !== 'POST') {
                response.setHeader('Allow', 'POST');
                return reply(405, 'Submit the Showcase form using POST.');
            }

            const origin = request.headers.origin;
            const allowed = local
                ? origin === 'http://' + request.headers.host &&
                  /^(?:::1|127\.0\.0\.1|::ffff:127\.0\.0\.1)$/.test(
                      request.socket.remoteAddress ?? '',
                  ) &&
                  /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(
                      request.headers.host ?? '',
                  )
                : origin === new URL(site.url).origin;
            if (!allowed)
                return reply(
                    403,
                    'Open the Showcase on its configured website to submit this form.',
                );

            const { variant, action } = endpoint!;
            if (!action || new URL(action, site.url).origin !== upstream)
                return reply(
                    503,
                    'The Showcase test API endpoint is not configured.',
                );

            const key = await readFormTestKey();
            if (!key)
                return reply(
                    503,
                    'Set CONTACT_TEST_KEY on the Showcase server to enable submissions.',
                );

            const image = variant === 'image';
            const type = request.headers['content-type'] ?? '';
            const expectedType = image
                ? 'multipart/form-data'
                : 'application/x-www-form-urlencoded';
            if (type.split(';', 1)[0]?.trim() !== expectedType)
                return reply(415, 'The form encoding is unsupported.');

            const limit = image ? 5 * 1024 * 1024 + 64 * 1024 : 16 * 1024;
            if (Number(request.headers['content-length']) > limit)
                return reply(413, 'The form submission is too large.');
            const chunks: Buffer[] = [];
            let size = 0;
            // Leave the socket open long enough to send a 413 for a chunked upload.
            for await (const chunk of request.iterator({
                destroyOnReturn: false,
            })) {
                size += chunk.length;
                if (size > limit)
                    return reply(413, 'The form submission is too large.');
                chunks.push(chunk);
            }
            const bytes = Buffer.concat(chunks);
            let body: FormData | URLSearchParams;
            try {
                body = image
                    ? await new Request(upstream, {
                          method: 'POST',
                          headers: { 'Content-Type': type },
                          body: new Uint8Array(bytes),
                      }).formData()
                    : new URLSearchParams(bytes.toString('utf8'));
            } catch {
                return reply(400, 'The form submission could not be read.');
            }
            body.set('test_key', key);

            const result = await fetch(new URL(action, site.url), {
                method: 'POST',
                body,
                redirect: 'error',
                signal: AbortSignal.timeout(15000),
            });
            if (!result.headers.get('content-type')?.startsWith('text/html'))
                return reply(
                    result.ok ? 502 : result.status,
                    'The test API did not return a form response.',
                );
            reply(
                result.status,
                await result.text(),
                'text/html; charset=utf-8',
            );
        }

        void submit().catch(() =>
            reply(502, 'The Showcase test service is unavailable.'),
        );
    };
}
