// “Always load” choices of ExternalContent, shared with EmbedConsent. Each
// choice is stored per website base path and service in localStorage.

const lifetime = 180 * 24 * 60 * 60 * 1000;

function key(base: string, service: string) {
    return `sproutsite:external-content:${base}:${service}`;
}

/** End of the stored choice in milliseconds, or undefined without a valid one. */
export function consentExpiry(
    base: string,
    service: string,
): number | undefined {
    try {
        const saved = JSON.parse(
            localStorage.getItem(key(base, service)) ?? 'null',
        ) as { expires?: unknown } | null;
        return typeof saved?.expires === 'number' && saved.expires > Date.now()
            ? saved.expires
            : undefined;
    } catch {
        // Unavailable storage is treated as no saved choice.
        return undefined;
    }
}

export function storeConsent(base: string, service: string, allow: boolean) {
    try {
        if (allow)
            localStorage.setItem(
                key(base, service),
                JSON.stringify({ expires: Date.now() + lifetime }),
            );
        else localStorage.removeItem(key(base, service));
    } catch {
        // Without storage the content still loads for this page view.
    }
}
