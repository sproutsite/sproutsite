import { spawnSync } from 'node:child_process';
import { createReadStream, existsSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/*
 * Builds the demo once per official theme and serves the three builds side
 * by side, so a change to the base or a theme can be compared in all three.
 * Rerun the command after a change; there is no live reload.
 *
 * Builds instead of three `astro dev` servers: parallel dev servers share the
 * project's `.astro/` directory and overwrite each other's generated content
 * files, which empties the content of every running dev server, including a
 * separate `npm run dev`. Sequential builds do not race.
 *
 * Usage: npm run preview:themes [-- minimal immersive]
 */
const ports = {
    default: 4331,
    minimal: 4332,
    immersive: 4333,
    warm: 4334,
    studio: 4335,
    tech: 4336,
} as const;
type Theme = keyof typeof ports;
const themes = Object.keys(ports) as Theme[];

const root = fileURLToPath(new URL('../', import.meta.url));
const astro = fileURLToPath(
    new URL('../node_modules/astro/bin/astro.mjs', import.meta.url),
);
const output = (theme: Theme) => join(root, 'artifacts', 'themes', theme, sep);

const requested = process.argv.slice(2);
for (const name of requested)
    if (!themes.includes(name as Theme))
        throw new Error(
            `Unknown theme "${name}". Expected one or more of: ${themes.join(', ')}.`,
        );
const selected = (requested.length ? requested : themes) as Theme[];

for (const theme of selected) {
    console.log(`\nBuilding ${theme} …`);
    rmSync(output(theme), { recursive: true, force: true });
    const result = spawnSync(
        process.execPath,
        [astro, 'build', '--outDir', output(theme)],
        {
            cwd: root,
            stdio: 'inherit',
            env: { ...process.env, SPROUTSITE_THEME: theme },
        },
    );
    if (result.status !== 0) {
        console.error(`Building ${theme} failed.`);
        process.exit(result.status ?? 1);
    }
}

const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.wasm': 'application/wasm',
    '.pf_meta': 'application/octet-stream',
};
const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

// A small static server like the production setup: folders serve their
// index.html, unknown paths get 404.html with status 404.
const servers = selected.map((theme) => {
    const directory = output(theme);
    const server = createServer((request, response) => {
        let pathname: string;
        try {
            pathname = decodeURIComponent(
                new URL(request.url ?? '/', 'http://localhost').pathname,
            );
        } catch {
            response.writeHead(400).end();
            return;
        }
        const target = normalize(join(directory, pathname));
        const inside = target.startsWith(directory);
        let file = target.endsWith(sep) ? join(target, 'index.html') : target;
        if (inside && !isFile(file) && isFile(join(file, 'index.html'))) {
            response.writeHead(301, { Location: `${pathname}/` }).end();
            return;
        }
        let status = 200;
        if (!inside || !isFile(file)) {
            file = join(directory, '404.html');
            status = 404;
        }
        response.writeHead(status, {
            'Content-Type': types[extname(file)] ?? 'application/octet-stream',
        });
        createReadStream(file).pipe(response);
    });
    server.listen(ports[theme], 'localhost');
    return server;
});

console.log(
    [
        '\nOfficial themes with the Sproutsite website:',
        ...selected.map(
            (theme) => `  ${theme.padEnd(9)} http://localhost:${ports[theme]}/`,
        ),
        'Press Ctrl+C to stop. Rerun the command to see later changes.',
    ].join('\n'),
);

const stop = () => {
    for (const server of servers) {
        server.close();
        server.closeAllConnections();
    }
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
