import type { StatisticsConsentAdapter } from './statistics-consent.js';

const cookiePrefix = 'sproutsite_ga4';
const deniedConsent = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
};

export function createGoogleAnalytics(
    measurementId: string,
): StatisticsConsentAdapter {
    const disableKey = `ga-disable-${measurementId}`;
    const tagWindow: Window & { dataLayer?: unknown[] } = window;
    let loading: Promise<void> | undefined;
    let initialized = false;
    let configured = false;

    function gtag(..._args: unknown[]) {
        (tagWindow.dataLayer ??= []).push(arguments);
    }

    function loadTag() {
        loading ??= new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.async = true;
            script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
            script.addEventListener('load', () => resolve(), { once: true });
            script.addEventListener(
                'error',
                () => {
                    script.remove();
                    loading = undefined;
                    reject(new Error('Could not load the Google tag.'));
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
            if (!initialized) {
                Reflect.set(tagWindow, disableKey, true);
                gtag('consent', 'default', deniedConsent);
                gtag('js', new Date());
                initialized = true;
            }
            await loadTag();
            if (signal.aborted) return;
            Reflect.set(tagWindow, disableKey, false);
            gtag('consent', 'update', { analytics_storage: 'granted' });
            if (!configured) {
                gtag('config', measurementId, {
                    allow_google_signals: false,
                    allow_ad_personalization_signals: false,
                    cookie_domain: 'none',
                    cookie_path: '/',
                    cookie_prefix: cookiePrefix,
                });
                configured = true;
            }
        },
        stop() {
            Reflect.set(tagWindow, disableKey, true);
            if (configured)
                gtag('consent', 'update', { analytics_storage: 'denied' });
            for (const cookie of document.cookie.split(';')) {
                const name = cookie.trim().split('=', 1)[0];
                if (name.startsWith(`${cookiePrefix}_`))
                    document.cookie = `${name}=; Path=/; Max-Age=0`;
            }
        },
    };
}
