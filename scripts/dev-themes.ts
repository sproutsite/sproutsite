import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/*
 * Starts one Astro dev server per official theme, so a change to the base or
 * a theme can be compared in all three at once. Each server sets
 * SPROUTSITE_THEME (see src/themes/website/theme.ts), which also gives it its
 * own Astro and Vite cache directory in astro.config.ts.
 *
 * `--ignore-lock` lets the servers run next to each other and next to
 * `npm run dev`: Astro's lock file tracks a single dev server, and its
 * `--force` would replace a running one. It also keeps them in the foreground.
 */
const themes = [
    { name: 'default', port: 4331 },
    { name: 'minimal', port: 4332 },
    { name: 'immersive', port: 4333 },
] as const;

const root = fileURLToPath(new URL('../', import.meta.url));
const astro = fileURLToPath(
    new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
);
const servers = new Map<string, ChildProcess>();
let stopping = false;

function prefixLines(name: string, chunk: Buffer) {
    for (const line of chunk.toString().split('\n')) {
        if (line.trim()) console.log(`[${name}] ${line}`);
    }
}

function stopAll(exitCode: number) {
    if (stopping) return;
    stopping = true;
    for (const server of servers.values()) server.kill('SIGTERM');
    process.exitCode = exitCode;
}

for (const { name, port } of themes) {
    const server = spawn(
        process.execPath,
        [astro, 'dev', '--port', String(port), '--ignore-lock'],
        {
            cwd: root,
            env: { ...process.env, SPROUTSITE_THEME: name },
            stdio: ['ignore', 'pipe', 'pipe'],
        },
    );
    servers.set(name, server);
    server.stdout?.on('data', (chunk: Buffer) => prefixLines(name, chunk));
    server.stderr?.on('data', (chunk: Buffer) => prefixLines(name, chunk));
    server.on('exit', (code) => {
        servers.delete(name);
        if (!stopping) {
            console.error(
                `[${name}] The dev server stopped (exit code ${code ?? 'none'}); stopping the others.`,
            );
            stopAll(code || 1);
        }
    });
}

console.log(
    [
        'Official themes with the Sproutsite website:',
        ...themes.map(
            ({ name, port }) => `  ${name.padEnd(9)} http://localhost:${port}/`,
        ),
        'Press Ctrl+C to stop all three.',
    ].join('\n'),
);

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
