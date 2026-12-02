import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { parse } from 'yaml';

export const contentComponentPrefix = '@site-components/';
const registryFile = 'src/content-components.yaml';

/** Project-owned components explicitly exposed to editorial MDX. */
export function loadContentComponents(
    root = process.cwd(),
): Map<string, string> {
    let data: unknown;
    try {
        data = parse(readFileSync(resolve(root, registryFile), 'utf8'));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT')
            return new Map();
        throw new Error(`${registryFile}: ${(error as Error).message}`, {
            cause: error,
        });
    }

    if (!data || typeof data !== 'object' || Array.isArray(data))
        throw new Error(
            `${registryFile}: expected a mapping of component names to Astro files.`,
        );

    const components = new Map<string, string>();
    for (const [name, path] of Object.entries(data)) {
        if (!/^[A-Z][A-Za-z0-9]*$/.test(name))
            throw new Error(
                `${registryFile}: ${name} must be a PascalCase component name.`,
            );
        if (
            typeof path !== 'string' ||
            !/^(?:\.\/)?src\/components\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.astro$/.test(
                path,
            )
        )
            throw new Error(
                `${registryFile}: ${name} must point to a project-relative .astro file under src/components/.`,
            );

        const absolute = resolve(root, path);
        let target: string;
        try {
            target = realpathSync(absolute);
            if (!statSync(target).isFile()) throw new Error('Expected a file.');
        } catch {
            throw new Error(
                `${registryFile}: ${name} does not point to an existing Astro file: ${path}`,
            );
        }
        const localPath = relative(
            resolve(realpathSync(root), 'src/components'),
            target,
        );
        if (
            localPath === '..' ||
            localPath.startsWith(`..${sep}`) ||
            isAbsolute(localPath) ||
            !target.endsWith('.astro')
        )
            throw new Error(
                `${registryFile}: ${name} must resolve to an Astro file inside the project's src/components/ directory.`,
            );

        components.set(name, absolute.replaceAll('\\', '/'));
    }
    return components;
}
