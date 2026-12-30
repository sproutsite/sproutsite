/** Video providers supported by VideoEmbed, with the data needed for consent. */
export const videoProviders = {
    youtube: {
        service: 'youtube',
        name: 'YouTube',
        recipient: 'Google',
        // Privacy-enhanced domain: it sets no cookies before playback.
        embedUrl: 'https://www.youtube-nocookie.com/embed/',
        watchUrl: 'https://www.youtube.com/watch',
    },
} as const;

export type VideoProvider = keyof typeof videoProviders;

export interface VideoSource {
    id: string;
    start?: number;
}

const youtubeId = /^[A-Za-z0-9_-]{11}$/;

/** Checks the video props and returns an error message, if any. */
export function videoSourceError(
    provider: VideoProvider,
    { id, start }: VideoSource,
): string | undefined {
    if (provider === 'youtube' && !youtubeId.test(id))
        return 'VideoEmbed id must be the 11-character YouTube video ID, for example 37aEF6uFIPs from https://www.youtube.com/watch?v=37aEF6uFIPs.';
    if (start !== undefined && !(Number.isInteger(start) && start >= 0))
        return 'VideoEmbed start must be a whole number of seconds, 0 or more.';
}

/** Address of the player, loaded only after consent. */
export function videoEmbedUrl(
    provider: VideoProvider,
    { id, start }: VideoSource,
    options: { language: string },
): string {
    const url = new URL(id, videoProviders[provider].embedUrl);
    // Suggestions at the end come only from the same channel.
    url.searchParams.set('rel', '0');
    url.searchParams.set('hl', options.language);
    if (start) url.searchParams.set('start', String(start));
    return url.href;
}

/** Address that opens the video on the provider's website, without consent. */
export function videoOpenUrl(
    provider: VideoProvider,
    { id, start }: VideoSource,
): string {
    const url = new URL(videoProviders[provider].watchUrl);
    url.searchParams.set('v', id);
    if (start) url.searchParams.set('t', `${start}s`);
    return url.href;
}
