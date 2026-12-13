/** Set by createSproutsiteConfig(); other Astro configurations keep the strict default. */
export const legalPlaceholdersVariable = 'SPROUTSITE_LEGAL_PLACEHOLDERS';

/** Whether a render must stop on missing or example legal details. */
export function requireCompleteLegalDetails(production: boolean): boolean {
    return production && process.env[legalPlaceholdersVariable] !== 'warn';
}
