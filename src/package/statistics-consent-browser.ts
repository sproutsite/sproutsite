import { statisticsConsent } from 'virtual:sproutsite/statistics-consent';
import type { StatisticsConsentAdapter } from './statistics-consent.js';

type Decision = 'allow' | 'deny';
const lifetime = 180 * 24 * 60 * 60 * 1000;

const panel = document.querySelector<HTMLElement>('[data-statistics-consent]');
const open = document.querySelector<HTMLButtonElement>(
    '[data-statistics-open]',
);

if (statisticsConsent && panel && (statisticsConsent.preview || open)) {
    initialize(panel, open, statisticsConsent);
}

function initialize(
    panel: HTMLElement,
    open: HTMLButtonElement | null,
    settings: NonNullable<typeof statisticsConsent>,
) {
    const key = `sproutsite:statistics-consent:${panel.dataset.base}`;
    const signature = JSON.stringify([
        settings.revision,
        settings.services
            .map(({ id, name, consentKey }) =>
                consentKey ? `${id}:${name}:${consentKey}` : `${id}:${name}`,
            )
            .sort(),
    ]);
    let active: AbortController | undefined;
    const started = new Set<StatisticsConsentAdapter>();
    let manual = false;
    let expiryTimer: number | undefined;

    function read(): { decision: Decision; expires: number } | undefined {
        if (settings.preview) return;
        try {
            const value = localStorage.getItem(key);
            if (!value) return;
            const saved = JSON.parse(value) as {
                signature?: unknown;
                decision?: unknown;
                expires?: unknown;
            } | null;
            if (
                saved?.signature === signature &&
                (saved.decision === 'allow' || saved.decision === 'deny') &&
                typeof saved.expires === 'number' &&
                Number.isFinite(saved.expires) &&
                saved.expires > Date.now()
            )
                return { decision: saved.decision, expires: saved.expires };
        } catch {
            // Unavailable storage is treated as no saved choice.
        }
    }

    let choice = read();

    function updateServices(allowed: boolean) {
        if (settings.preview) return;
        if (!allowed) {
            active?.abort();
            active = undefined;
            for (const adapter of started) {
                try {
                    adapter.stop();
                } catch (error) {
                    console.error(
                        'Could not stop a statistics adapter.',
                        error,
                    );
                }
            }
            started.clear();
        } else if (!active) {
            active = new AbortController();
            const { signal } = active;
            for (const service of settings.services) {
                void service
                    .load()
                    .then(({ default: adapter }) => {
                        if (signal.aborted) return;
                        started.add(adapter);
                        return adapter.start(signal);
                    })
                    .catch((error: unknown) => {
                        if (!signal.aborted)
                            console.error(
                                `Could not start statistics service ${service.id}.`,
                                error,
                            );
                    });
            }
        }
    }

    function render() {
        window.clearTimeout(expiryTimer);
        if (choice && choice.expires <= Date.now()) choice = undefined;
        if (choice) {
            // Long lifetimes exceed the maximum duration of a JavaScript timer.
            expiryTimer = window.setTimeout(
                render,
                Math.min(choice.expires - Date.now(), 2_147_483_647),
            );
        }
        panel.hidden = !manual && choice !== undefined;
        open?.setAttribute('aria-expanded', String(!panel.hidden));
        updateServices(choice?.decision === 'allow');
    }

    for (const button of panel.querySelectorAll<HTMLButtonElement>(
        '[data-statistics-choice]',
    )) {
        button.addEventListener('click', () => {
            const decision =
                button.dataset.statisticsChoice === 'allow' ? 'allow' : 'deny';
            choice = { decision, expires: Date.now() + lifetime };
            if (!settings.preview) {
                try {
                    localStorage.setItem(
                        key,
                        JSON.stringify({ ...choice, signature }),
                    );
                } catch {
                    // Retain the current choice for this page, and discard any stale stored choice.
                    try {
                        localStorage.removeItem(key);
                    } catch {
                        /* Storage is unavailable. */
                    }
                }
            }
            const restoreFocus = manual;
            manual = false;
            render();
            if (restoreFocus) open?.focus({ preventScroll: true });
        });
    }

    open?.addEventListener('click', () => {
        manual = true;
        render();
        panel.focus();
    });
    window.addEventListener('storage', (event) => {
        if (settings.preview || (event.key !== key && event.key !== null))
            return;
        choice = read();
        render();
    });
    window.addEventListener('pageshow', (event) => {
        if (settings.preview || !event.persisted) return;
        choice = read();
        render();
    });

    if (open) open.hidden = false;
    render();
}
