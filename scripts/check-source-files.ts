import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Generated output and dependencies; `artifacts/` holds ignored build output
// such as `npm run preview:themes` and starter previews.
const ignored = new Set([
    'node_modules',
    'dist',
    'artifacts',
    'storybook-static',
    '.astro',
    '.git',
]);
function sourceFiles(directory: string): string[] {
    return readdirSync(directory).flatMap((name) => {
        if (ignored.has(name)) return [];
        const path = join(directory, name);
        return statSync(path).isDirectory() ? sourceFiles(path) : [path];
    });
}
const violations = sourceFiles('.').filter((path) =>
    /\.(?:js|mjs|cjs)$/.test(path),
);
if (violations.length > 0)
    throw new Error(
        `Own JavaScript source files are forbidden: ${violations.join(', ')}`,
    );
console.log('No own JavaScript source files found.');
