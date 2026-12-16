import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Whether a website-root-relative link points to a file in the public
 * directory, for example a download. Such files are shared by all locales and
 * keep their path; directories and `..` segments never match.
 */
export function isPublicFile(publicDirectory: string, target: string): boolean {
    const [path = ''] = target.split(/[?#]/, 1);
    if (!/\.[a-z0-9]+$/i.test(path) || path.split('/').includes('..'))
        return false;
    const file = resolve(publicDirectory, `.${path}`);
    return existsSync(file) && statSync(file).isFile();
}
