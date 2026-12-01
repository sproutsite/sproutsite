import { readFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { parseEnv } from 'node:util';
import { formVariants } from '../../src/lib/sproutsite/forms.js';
import type { SiteConfig } from '../../src/lib/sproutsite/types.js';
import { withBase } from '../../src/lib/sproutsite/urls.js';

const upstream = 'https://api.sproutsite.dev';
const responsePolicy =
    "sandbox; default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";

async function readKey(name: 'FORM_TEST_KEY' | 'FORM_KEY') {
    const local = await readFile('.env', 'utf8').catch(
        (error: NodeJS.ErrnoException) => {
            if (error.code === 'ENOENT') return '';
            throw error;
        },
    );
    const env = parseEnv(local);
    const key =
        process.env[name] ||
        env[name] ||
        (name === 'FORM_TEST_KEY'
            ? process.env.CONTACT_TEST_KEY || env.CONTACT_TEST_KEY
            : undefined);
    return key && /^[a-f0-9]{64}$/.test(key) ? key : undefined;
}

export const readFormTestKey = () => readKey('FORM_TEST_KEY');
export const readFormKey = () => readKey('FORM_KEY');

export function formProxy(
    site: SiteConfig,
    local: boolean,
    contactMail = false,
) {
    const mailPath = withBase('/_forms/contact', site.base);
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
        const liveContact = contactMail && request.url === mailPath;
        const endpoint = liveContact
            ? { variant: 'contact', action: upstream + '/contact/send' }
            : actions.get(request.url ?? '');
        if (!endpoint) return next();
        const { variant, action } = endpoint;
        const json = (request.headers.accept ?? '')
            .split(',')
            .some(
                (type) => type.trim().split(';', 1)[0] === 'application/json',
            );
        const responseType = json ? 'application/json' : 'text/html';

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
                    Vary: 'Accept',
                    'X-Content-Type-Options': 'nosniff',
                })
                .end(message);
        }

        async function submit() {
            if (request.method !== 'POST') {
                response.setHeader('Allow', 'POST');
                return reply(405, 'Submit the form using POST.');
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
                    'Open the form on its configured website to submit it.',
                );

            const target = action ? new URL(action, site.url) : undefined;
            if (!target || target.origin !== upstream)
                return reply(
                    503,
                    'The Showcase test API endpoint is not configured.',
                );

            const key = await (liveContact ? readFormKey() : readFormTestKey());
            if (!key)
                return reply(
                    503,
                    liveContact
                        ? 'The contact form is unavailable.'
                        : 'Set FORM_TEST_KEY on the Showcase server to enable submissions.',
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
            const headers = new Headers({ Accept: responseType });
            let payload: BodyInit | undefined = body;
            let method = 'POST';

            if (json || liveContact) {
                headers.set('Authorization', 'Bearer ' + key);
                body.delete('test_key');
                if (variant === 'lookup') {
                    // Version 0.1.3 exposes JSON retrieval as GET /test/values/{id}.
                    const id = body.get('id');
                    if (typeof id !== 'string' || !/^[a-f0-9]{32}$/.test(id))
                        return reply(422, 'The test value ID is invalid.');
                    const path = target.pathname.replace(
                        /\/lookup\/?$/,
                        '/' + id,
                    );
                    if (path === target.pathname)
                        return reply(
                            503,
                            'The Showcase lookup endpoint is not configured.',
                        );
                    target.pathname = path;
                    method = 'GET';
                    payload = undefined;
                } else if (json && body instanceof URLSearchParams) {
                    headers.set('Content-Type', 'application/json');
                    payload = JSON.stringify(Object.fromEntries(body));
                }
            } else {
                body.set('test_key', key);
            }

            const result = await fetch(target, {
                method,
                headers,
                body: payload,
                redirect: 'error',
                signal: AbortSignal.timeout(liveContact ? 25000 : 15000),
            });
            if (!result.headers.get('content-type')?.startsWith(responseType))
                return reply(
                    result.ok ? 502 : result.status,
                    'The API did not return a form response.',
                );
            reply(
                result.status,
                await result.text(),
                responseType + '; charset=utf-8',
            );
        }

        void submit().catch(() =>
            reply(502, 'The form service is unavailable.'),
        );
    };
}
