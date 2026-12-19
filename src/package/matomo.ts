import type { StatisticsConsentAdapter } from './statistics-consent.js';

export interface MatomoSettings {
    /** Matomo address with a trailing slash, for example `https://matomo.example.com/`. */
    url: string;
    siteId: string;
    /** `false` measures without Matomo cookies (`disableCookies`). */
    cookies: boolean;
    excludedQueryParams?: string[];
    /** Script address when it differs from `${url}matomo.js`, as with some Matomo Cloud setups. */
    scriptUrl?: string;
}

type MatomoCommand = [method: string, ...args: unknown[]];

/** Search details from the `sproutsite:search` event of the search component. */
function searchDetail(event: Event) {
    if (!(event instanceof CustomEvent)) return undefined;
    const detail: unknown = event.detail;
    if (
        typeof detail !== 'object' ||
        detail === null ||
        !('query' in detail) ||
        typeof detail.query !== 'string' ||
        !('resultCount' in detail) ||
        typeof detail.resultCount !== 'number'
    )
        return undefined;
    return { query: detail.query, resultCount: detail.resultCount };
}

export function createMatomo(
    settings: MatomoSettings,
): StatisticsConsentAdapter {
    const tagWindow: Window & { _paq?: MatomoCommand[] } = window;
    let loading: Promise<void> | undefined;
    let loaded = false;
    let pageTracked = false;

    function push(...commands: MatomoCommand[]) {
        (tagWindow._paq ??= []).push(...commands);
    }

    function trackSearch(event: Event) {
        const detail = searchDetail(event);
        if (detail)
            push(['trackSiteSearch', detail.query, false, detail.resultCount]);
    }

    function loadMatomo() {
        loading ??= new Promise<void>((resolve, reject) => {
            // requireConsent blocks tracking until setConsentGiven in start().
            push(['requireConsent']);
            if (!settings.cookies) push(['disableCookies']);
            push(
                ['setTrackerUrl', `${settings.url}matomo.php`],
                ['setSiteId', settings.siteId],
            );
            if (settings.excludedQueryParams?.length)
                push(['setExcludedQueryParams', settings.excludedQueryParams]);
            const script = document.createElement('script');
            script.async = true;
            script.src = settings.scriptUrl ?? `${settings.url}matomo.js`;
            script.addEventListener(
                'load',
                () => {
                    loaded = true;
                    resolve();
                },
                { once: true },
            );
            script.addEventListener(
                'error',
                () => {
                    script.remove();
                    loading = undefined;
                    reject(new Error('Could not load matomo.js.'));
                },
                { once: true },
            );
            document.head.append(script);
        });
        return loading;
    }

    return {
        async start(signal) {
            if (signal.aborted) return;
            await loadMatomo();
            if (signal.aborted) return;
            push(['setConsentGiven']);
            if (!pageTracked) {
                pageTracked = true;
                push(['trackPageView'], ['enableLinkTracking']);
            }
            window.addEventListener('sproutsite:search', trackSearch, {
                signal,
            });
        },
        stop() {
            if (!loaded) return;
            push(['forgetConsentGiven'], ['requireConsent'], ['deleteCookies']);
            // Sproutsite stores the visitor's choice itself.
            document.cookie =
                'mtm_consent_removed=; Path=/; Max-Age=0; SameSite=Lax';
        },
    };
}
