import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { createServer as createTlsServer } from 'node:tls';
import { setTimeout as delay } from 'node:timers/promises';
import { formProxy } from '../tools/forms/proxy.js';
import { loadSiteConfig } from '../src/lib/sproutsite/site-config.js';

const api = resolve(process.argv[2] ?? '../sproutsite-api');
assert.ok(
    existsSync(join(api, 'vendor/autoload.php')),
    'Install the API dependencies with composer install before running this check.',
);

const host = '127.0.0.1';
const stage = await mkdtemp(join(tmpdir(), 'sproutsite-contact-'));
const keyFile = join(stage, 'tls.key');
const certFile = join(stage, 'tls.pem');
const formKey = randomBytes(32).toString('hex');
const testKey = randomBytes(32).toString('hex');
const fetchLocal = globalThis.fetch;
const accepted: { recipient: string; message: string }[] = [];
let attempts = 0;
let rejectMail = false;

try {
    execFileSync(
        'openssl',
        [
            'req',
            '-x509',
            '-newkey',
            'rsa:2048',
            '-nodes',
            '-days',
            '1',
            '-subj',
            '/CN=127.0.0.1',
            '-addext',
            'subjectAltName=IP:127.0.0.1',
            '-keyout',
            keyFile,
            '-out',
            certFile,
        ],
        { stdio: 'ignore' },
    );
    const smtp = createTlsServer(
        {
            key: await readFile(keyFile),
            cert: await readFile(certFile),
        },
        (socket) => {
            attempts += 1;
            let recipient = '';
            let data: string[] | undefined;
            const reply = (line: string) => socket.write(line + '\r\n');
            socket.on('error', () => socket.destroy());
            socket.setTimeout(5000, () => socket.destroy());
            reply('220 localhost ESMTP');
            const lines = createInterface({
                input: socket,
                crlfDelay: Infinity,
            });
            lines.on('line', (line) => {
                if (data) {
                    if (line !== '.') {
                        data.push(line.startsWith('..') ? line.slice(1) : line);
                        return;
                    }
                    if (!rejectMail)
                        accepted.push({ recipient, message: data.join('\n') });
                    reply(
                        rejectMail
                            ? '554 Test delivery failure'
                            : '250 Accepted',
                    );
                    data = undefined;
                    return;
                }

                const [command] = line.split(' ', 1);
                switch (command?.toUpperCase()) {
                    case 'EHLO':
                        reply('250-localhost\r\n250 AUTH PLAIN');
                        break;
                    case 'AUTH':
                        reply('334 ');
                        lines.once('line', (credentials) => {
                            reply(
                                Buffer.from(
                                    credentials,
                                    'base64',
                                ).toString() === '\0fixture\0fixture-password'
                                    ? '235 Authenticated'
                                    : '535 Authentication failed',
                            );
                        });
                        break;
                    case 'MAIL':
                        reply('250 Sender accepted');
                        break;
                    case 'RCPT':
                        recipient = line;
                        reply('250 Recipient accepted');
                        break;
                    case 'DATA':
                        data = [];
                        reply('354 End with a dot');
                        break;
                    case 'QUIT':
                        socket.end('221 Closing connection\r\n');
                        break;
                }
            });
        },
    );
    smtp.listen(0, host);
    await once(smtp, 'listening');

    try {
        const reserve = createServer().listen(0, host);
        await once(reserve, 'listening');
        const port = (reserve.address() as AddressInfo).port;
        await new Promise<void>((done) => reserve.close(() => done()));
        const apiUrl = `http://${host}:${port}`;
        const php = spawn(
            process.env.PHP_BINARY ?? 'php',
            [
                '-c',
                join(api, 'docker/api.ini'),
                '-d',
                `openssl.cafile=${certFile}`,
                '-S',
                `${host}:${port}`,
                '-t',
                join(api, 'public'),
                join(api, 'public/index.php'),
            ],
            {
                env: {
                    PATH: process.env.PATH,
                    FORM_KEY: formKey,
                    FORM_TEST_KEY: testKey,
                    CONTACT_MAIL_FROM: 'sender@example.test',
                    CONTACT_MAIL_TO: 'recipient@example.test',
                    CONTACT_SMTP_HOST: host,
                    CONTACT_SMTP_PORT: String(
                        (smtp.address() as AddressInfo).port,
                    ),
                    CONTACT_SMTP_ENCRYPTION: 'smtps',
                    CONTACT_SMTP_USER: 'fixture',
                    CONTACT_SMTP_PASSWORD: 'fixture-password',
                },
                stdio: 'ignore',
            },
        );

        try {
            await once(php, 'spawn');
            const started = Date.now();
            while (
                !(await fetchLocal(apiUrl + '/healthz', {
                    signal: AbortSignal.timeout(1000),
                }).then(
                    (response) => response.ok,
                    () => false,
                ))
            ) {
                assert.equal(
                    php.exitCode,
                    null,
                    'The local API stopped during startup.',
                );
                assert.ok(
                    Date.now() - started < 5000,
                    'The local API did not become ready.',
                );
                await delay(50);
            }

            // Redirect the production proxy URL to the isolated PHP fixture.
            globalThis.fetch = (input, init) => {
                assert.equal(
                    String(input),
                    'https://api.sproutsite.dev/contact/send',
                );
                assert.equal(
                    new Headers(init?.headers).get('authorization'),
                    'Bearer ' + formKey,
                );
                return fetchLocal(apiUrl + '/contact/send', init);
            };
            const originalKey = process.env.FORM_KEY;
            process.env.FORM_KEY = formKey;
            const proxy = formProxy(
                { ...loadSiteConfig(), base: '/' },
                true,
                true,
            );
            const website = createServer((request, response) =>
                proxy(request, response, () => response.writeHead(404).end()),
            ).listen(0, host);
            try {
                await once(website, 'listening');
                const origin = `http://${host}:${(website.address() as AddressInfo).port}`;
                const submit = (email: string) =>
                    fetchLocal(origin + '/_forms/contact', {
                        method: 'POST',
                        headers: { Origin: origin, Accept: 'application/json' },
                        body: new URLSearchParams({
                            name: 'Test visitor',
                            email,
                            message: 'Synthetic contact inquiry.',
                            locale: 'en',
                        }),
                        signal: AbortSignal.timeout(10_000),
                    });

                const invalid = await submit('invalid');
                assert.equal(invalid.status, 422);
                assert.equal((await invalid.json()).error, 'invalid_fields');
                assert.equal(attempts, 0, 'Invalid input reached SMTP.');

                const success = await submit('visitor@example.test');
                assert.equal(success.status, 200);
                assert.equal((await success.json()).status, 'sent');
                assert.equal(accepted.length, 1);
                assert.match(
                    accepted[0]!.recipient,
                    /<recipient@example\.test>/,
                );
                assert.match(
                    accepted[0]!.message,
                    /^Reply-To: visitor@example\.test$/m,
                );
                assert.match(
                    accepted[0]!.message,
                    /Synthetic contact inquiry\./,
                );

                rejectMail = true;
                const failure = await submit('visitor@example.test');
                assert.equal(failure.status, 502);
                assert.equal((await failure.json()).error, 'delivery_failed');
                assert.equal(accepted.length, 1);
                assert.equal(
                    attempts,
                    2,
                    'The proxy did not retry SMTP delivery.',
                );

                console.log(
                    'Contact flow verified: invalid input, SMTP acceptance, and SMTP failure.',
                );
            } finally {
                globalThis.fetch = fetchLocal;
                if (originalKey === undefined) delete process.env.FORM_KEY;
                else process.env.FORM_KEY = originalKey;
                await new Promise<void>((done) => website.close(() => done()));
            }
        } finally {
            if (php.exitCode === null && php.signalCode === null && php.pid) {
                const exited = once(php, 'exit');
                php.kill();
                await exited;
            }
        }
    } finally {
        await new Promise<void>((done) => smtp.close(() => done()));
    }
} finally {
    await rm(stage, { recursive: true, force: true });
}
