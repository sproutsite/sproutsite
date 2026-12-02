import type { CollectionEntry } from 'astro:content';
import { logicalId } from './locales.js';
import { pageDirectoryFromId, routeFromPageId } from './urls.js';
import type { SectionTone, Tone } from './types.js';

type PageEntry = CollectionEntry<'pages'>;
type DocumentEntry = CollectionEntry<'documents'>;
type PageEntryLike = { id: string; data: object };
type DocumentEntryLike = { id: string; data: { tone: SectionTone } };

export interface AssembledPage<
    TPage extends PageEntryLike = PageEntry,
    TDocument extends DocumentEntryLike = DocumentEntry,
> {
    entry: TPage;
    route: string;
    hero?: TDocument;
    sections: TDocument[];
}

const sectionName = /(?:^|\/)(\d{2,})-[a-z0-9][a-z0-9-]*$/;

export function assemblePages<
    TPage extends PageEntryLike,
    TDocument extends DocumentEntryLike,
>(
    pageEntries: TPage[],
    documentEntries: TDocument[],
    routeForPage?: (entry: TPage) => string,
    idForEntry: (entry: TPage | TDocument) => string = (entry) => entry.id,
    directoryUrls?: Readonly<Record<string, string>>,
): AssembledPage<TPage, TDocument>[] {
    const urlByDirectory = new Map(Object.entries(directoryUrls ?? {}));
    for (const entry of pageEntries) {
        const { url } = entry.data as { url?: string };
        if (url !== undefined)
            urlByDirectory.set(pageDirectoryFromId(idForEntry(entry)), url);
    }
    const pages = pageEntries.map((entry) => {
        const directory = pageDirectoryFromId(idForEntry(entry));
        const prefix = directory === '' ? '' : `${directory}/`;
        const ownDocuments = documentEntries.filter(
            (document) =>
                idForEntry(document).startsWith(prefix) &&
                !idForEntry(document).slice(prefix.length).includes('/'),
        );
        const hero = ownDocuments.find(
            (document) => idForEntry(document) === `${prefix}hero`,
        );
        const sections = ownDocuments
            .filter((document) => sectionName.test(idForEntry(document)))
            .sort(
                (left, right) =>
                    Number(sectionName.exec(idForEntry(left))?.[1]) -
                    Number(sectionName.exec(idForEntry(right))?.[1]),
            );
        return {
            entry,
            route:
                routeForPage?.(entry) ??
                routeFromPageId(idForEntry(entry), (path) =>
                    urlByDirectory.get(path),
                ),
            hero,
            sections,
        };
    });
    return pages.sort((left, right) => left.route.localeCompare(right.route));
}

export function toneOf(document: DocumentEntryLike): Tone {
    const tone = document.data.tone;
    if (typeof tone === 'string') return tone;
    const match = sectionName.exec(logicalId(document.id));
    if (!match)
        throw new Error(
            `${document.id}: odd/even tones require a numbered section.`,
        );
    return tone[Number(match[1]) % 2 === 1 ? 'odd' : 'even'];
}
