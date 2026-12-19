/**
 * Lucide icon names that were canonical in a supported `@lucide/astro`
 * version and were renamed later. The Icon component still renders them with
 * the new icon and warns during the build, so existing websites keep building
 * after a compatible Lucide update.
 *
 * Maintenance: after raising `@lucide/astro`, compare the canonical exports
 * of `node_modules/@lucide/astro/src/icons/index.ts` with the previous
 * version. Add every name that is no longer canonical, mapped to the name in
 * its `@deprecated` note in `src/aliases/aliases.ts`. `tests/lucide-aliases.test.ts`
 * checks that each old name is no longer canonical and each new name exists.
 * Remove entries only in a breaking release and list them in CHANGELOG.md.
 */
export const deprecatedLucideNames = {
    // Renamed between @lucide/astro 1.73.0 and 1.94.0.
    Accessibility: 'PersonWheelchairMobility',
    Bike: 'PersonCycling',
    FoldHorizontal: 'ArrowsToAxisDashedVertical',
    FoldVertical: 'ArrowsToAxisDashedHorizontal',
    Link2: 'LinkHorizontal',
    Link2Off: 'LinkHorizontalOff',
    Navigation2: 'NavigationVertical',
    Navigation2Off: 'NavigationVerticalOff',
    PersonStanding: 'PersonArmsSpread',
    SquareCenterlineDashedHorizontal: 'SquareAxisDashedVertical',
    SquareCenterlineDashedVertical: 'SquareAxisDashedHorizontal',
    SquareSplitHorizontal: 'SquareAxisVertical',
    SquareSplitVertical: 'SquareAxisHorizontal',
    TrianglesCenterlineDashedHorizontal: 'CaretsToAxisDashedHorizontal',
    TrianglesCenterlineDashedVertical: 'CaretsToAxisDashedVertical',
    UnfoldHorizontal: 'ArrowsFromAxisDashedVertical',
    UnfoldVertical: 'ArrowsFromAxisDashedHorizontal',
    Unlink: 'LinkBroken',
    Unlink2: 'LinkHorizontalBroken',
} as const;

export type DeprecatedLucideName = keyof typeof deprecatedLucideNames;

/** Returns the current name for a deprecated Lucide name, otherwise undefined. */
export function lucideReplacement(name: string): string | undefined {
    return Object.hasOwn(deprecatedLucideNames, name)
        ? deprecatedLucideNames[name as DeprecatedLucideName]
        : undefined;
}

const reported = new Set<string>();

/** Warns once per deprecated name and page that the website should switch names. */
export function warnDeprecatedLucideName(name: string, page: string): void {
    const replacement = lucideReplacement(name);
    const key = `${name}\n${page}`;
    if (!replacement || reported.has(key)) return;
    reported.add(key);
    console.warn(
        `Sproutsite Icon: the Lucide name "${name}" on ${page} is deprecated and may stop working in a future Sproutsite version. Replace it with "${replacement}".`,
    );
}
