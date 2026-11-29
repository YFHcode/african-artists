/**
 * Everything about an article that does not depend on the language.
 *
 * The words live in content/<collection>/<slug>/<locale>.md; this file holds
 * the facts every edition shares — which countries, which years, what it links
 * to, when it was published and last meaningfully revised — so that five
 * translations cannot drift apart on them.
 *
 * `updated` is the date the article's content last changed in a way a reader
 * would notice. It feeds the sitemap's lastmod and the Article schema's
 * dateModified; bumping it without a real change is fake freshness.
 *
 * Imports only other pure modules, so the content tests and the browser can
 * load it.
 */

import { LOCALES, type Locale } from '../lib/i18n.ts';
import { EXPANSION_BATCHES } from './expansion.ts';
import { type Medium, hubPath, releasedHubs } from './hubs.ts';
import { indexedEditions } from './index-policy.ts';
import { MUSEUMS, MUSEUMS_RELEASE } from './museums.ts';
import { ORIGINAL_ARTISTS, ROSTER, type RosterEntry } from './roster.ts';
import { isReleased, releaseDate } from './waves.ts';

export const COLLECTIONS = ['art-forms', 'artists', 'movements', 'regions', 'music', 'instruments', 'guides', 'museums'] as const;
export type Collection = (typeof COLLECTIONS)[number];

export type CountryCode =
    | 'AO' | 'BF' | 'BJ' | 'BW' | 'CD' | 'CF' | 'CG' | 'CI' | 'CM' | 'CV'
    | 'DZ' | 'EG' | 'ER' | 'ET' | 'GA' | 'GH' | 'GM' | 'GN' | 'GQ' | 'KE'
    | 'LR' | 'LY' | 'MA' | 'MG' | 'ML' | 'MU' | 'MW' | 'MZ' | 'NA' | 'NG'
    | 'RW' | 'SD' | 'SL' | 'SN' | 'SO' | 'TD' | 'TG' | 'TN' | 'TZ' | 'UG'
    | 'ZA' | 'ZM' | 'ZW';

/**
 * Which countries each region page gathers. Every country an article is
 * tagged with belongs to exactly one region (a test checks it), so a region
 * page lists everything on the site from that part of the continent.
 * Conventional groupings, not the UN's: Mozambique and Zimbabwe sit with
 * Southern Africa, Sudan with North Africa, Angola with Central Africa,
 * Madagascar and Mauritius with East Africa.
 */
export const REGIONS: Record<string, CountryCode[]> = {
    'north-africa': ['DZ', 'EG', 'LY', 'MA', 'SD', 'TN'],
    'west-africa': ['BF', 'BJ', 'CI', 'CV', 'GH', 'GM', 'GN', 'LR', 'ML', 'NG', 'SL', 'SN', 'TG'],
    'central-africa': ['AO', 'CD', 'CF', 'CG', 'CM', 'GA', 'GQ', 'TD'],
    'east-africa': ['ER', 'ET', 'KE', 'MG', 'MU', 'RW', 'SO', 'TZ', 'UG'],
    'southern-africa': ['BW', 'MW', 'MZ', 'NA', 'ZA', 'ZM', 'ZW'],
};

export interface Entry {
    collection: Collection;
    slug: string;
    countries: CountryCode[];
    /** Years shown on cards: '1917–1994', '1944–', '1958–1962', '1970s–'. */
    years?: string;
    /** Up to six related articles, as 'collection/slug'. Rendered in order. */
    related: string[];
    published: string;
    updated: string;
    /** Editions this article exists in. Absent: all five. English is always one. */
    locales?: readonly Locale[];
    /** Artists: the Wikidata item, for Person schema and the generated facts. */
    qid?: string;
    /** Artists: a researched profile, or a short one with generated facts (roster.ts). */
    kind?: 'full' | 'short';
    media?: Medium[];
    /** Museums: what the Museum schema and the further-reading links need (museums.ts). */
    museum?: { city: string; website?: string; wikipedia?: string };
    /** A dated event the page is about: becomes Event structured data (schema.ts). */
    event?: { name: string; start: string; end: string; city: string; url: string };
}

const LAUNCH = '2026-10-07';
/** The contact page replaced the domain-sale page at /buy. */
const CONTACT_PAGE = '2026-11-01';
/** Art forms, regions, two guides and the Spanish edition. */
const EXPANSION = '2026-10-08';

function entry(
    collection: Collection,
    slug: string,
    countries: CountryCode[],
    years: string | undefined,
    related: string[],
    published: string = LAUNCH
): Entry {
    return { collection, slug, countries, years, related, published, updated: published };
}

const REGION_SLUGS = Object.keys(REGIONS);
const region = (slug: string) =>
    entry('regions', slug, [], undefined, REGION_SLUGS.filter((s) => s !== slug).map((s) => `regions/${s}`), EXPANSION);

export const CATALOG: Entry[] = [
    // Art forms and traditions: the broad subjects first, then named traditions.
    entry('art-forms', 'african-masks', [], undefined, ['art-forms/african-sculpture', 'art-forms/african-textiles', 'guides/how-to-buy-african-art', 'guides/african-art-history'], EXPANSION),
    entry('art-forms', 'african-sculpture', [], undefined, ['art-forms/african-masks', 'art-forms/benin-bronzes', 'art-forms/shona-sculpture', 'artists/ousmane-sow'], EXPANSION),
    entry('art-forms', 'african-textiles', [], undefined, ['art-forms/kente-cloth', 'art-forms/mudcloth', 'art-forms/adinkra-symbols', 'artists/el-anatsui'], EXPANSION),
    entry('art-forms', 'african-beadwork', [], undefined, ['artists/esther-mahlangu', 'art-forms/african-textiles', 'art-forms/african-masks', 'regions/southern-africa'], EXPANSION),
    entry('art-forms', 'african-pottery', [], undefined, ['art-forms/african-sculpture', 'guides/african-women-artists', 'art-forms/african-beadwork', 'guides/how-to-buy-african-art'], EXPANSION),
    entry('art-forms', 'african-rock-art', [], undefined, ['guides/african-art-history', 'regions/southern-africa', 'regions/north-africa', 'art-forms/african-sculpture'], EXPANSION),
    entry('art-forms', 'african-photography', [], undefined, ['artists/seydou-keita', 'artists/malick-sidibe', 'guides/contemporary-african-art', 'guides/african-art-fairs-and-biennales'], EXPANSION),
    entry('art-forms', 'kente-cloth', ['GH'], undefined, ['art-forms/adinkra-symbols', 'art-forms/african-textiles', 'artists/el-anatsui', 'music/highlife'], EXPANSION),
    entry('art-forms', 'adinkra-symbols', ['GH'], undefined, ['art-forms/kente-cloth', 'art-forms/african-textiles', 'regions/west-africa', 'art-forms/mudcloth'], EXPANSION),
    entry('art-forms', 'mudcloth', ['ML'], undefined, ['art-forms/african-textiles', 'art-forms/kente-cloth', 'artists/malick-sidibe', 'regions/west-africa'], EXPANSION),
    entry('art-forms', 'benin-bronzes', ['NG'], undefined, ['art-forms/african-sculpture', 'guides/where-to-see-african-art', 'guides/african-art-history', 'regions/west-africa'], EXPANSION),
    entry('art-forms', 'ethiopian-art', ['ET'], undefined, ['regions/east-africa', 'guides/african-art-history', 'artists/ibrahim-el-salahi', 'art-forms/african-textiles'], EXPANSION),
    entry('art-forms', 'tingatinga', ['TZ'], '1968–', ['movements/congolese-popular-painting', 'art-forms/makonde-art', 'regions/east-africa', 'guides/how-to-buy-african-art'], EXPANSION),
    entry('art-forms', 'makonde-art', ['MZ', 'TZ'], undefined, ['art-forms/tingatinga', 'art-forms/african-masks', 'artists/malangatana', 'art-forms/shona-sculpture'], EXPANSION),
    entry('art-forms', 'shona-sculpture', ['ZW'], '1950s–', ['art-forms/african-sculpture', 'art-forms/makonde-art', 'regions/southern-africa', 'artists/ousmane-sow'], EXPANSION),

    // Visual artists
    entry('artists', 'el-anatsui', ['GH', 'NG'], '1944–', ['movements/zaria-art-society', 'artists/ben-enwonwu', 'artists/esther-mahlangu', 'guides/where-to-see-african-art']),
    entry('artists', 'ben-enwonwu', ['NG'], '1917–1994', ['movements/zaria-art-society', 'artists/el-anatsui', 'artists/njideka-akunyili-crosby', 'guides/how-to-buy-african-art']),
    entry('artists', 'njideka-akunyili-crosby', ['NG'], '1983–', ['artists/wangechi-mutu', 'artists/ben-enwonwu', 'artists/el-anatsui', 'guides/african-art-fairs-and-biennales']),
    entry('artists', 'wangechi-mutu', ['KE'], '1972–', ['artists/njideka-akunyili-crosby', 'artists/el-anatsui', 'guides/where-to-see-african-art', 'guides/african-women-artists']),
    entry('artists', 'esther-mahlangu', ['ZA'], '1935–', ['artists/el-anatsui', 'artists/malangatana', 'guides/where-to-see-african-art', 'music/amapiano']),
    entry('artists', 'ibrahim-el-salahi', ['SD'], '1930–', ['movements/khartoum-school', 'artists/farid-belkahia', 'artists/mahmoud-said', 'guides/where-to-see-african-art']),
    entry('artists', 'cheri-samba', ['CD'], '1956–', ['movements/congolese-popular-painting', 'music/congolese-rumba', 'artists/ousmane-sow', 'guides/african-women-artists']),
    entry('artists', 'malick-sidibe', ['ML'], '1935–2016', ['artists/seydou-keita', 'guides/african-art-fairs-and-biennales', 'music/mbalax', 'guides/where-to-see-african-art']),
    entry('artists', 'seydou-keita', ['ML'], '1921–2001', ['artists/malick-sidibe', 'guides/african-art-fairs-and-biennales', 'guides/african-women-artists', 'guides/how-to-buy-african-art']),
    entry('artists', 'ousmane-sow', ['SN'], '1935–2016', ['movements/ecole-de-dakar', 'artists/cheri-samba', 'artists/el-anatsui', 'guides/where-to-see-african-art']),
    entry('artists', 'malangatana', ['MZ'], '1936–2011', ['artists/esther-mahlangu', 'music/semba', 'artists/ibrahim-el-salahi', 'guides/african-women-artists']),
    entry('artists', 'farid-belkahia', ['MA'], '1934–2014', ['movements/casablanca-school', 'artists/baya', 'artists/ibrahim-el-salahi', 'music/gnawa']),
    entry('artists', 'baya', ['DZ'], '1931–1998', ['artists/farid-belkahia', 'artists/mahmoud-said', 'music/rai', 'guides/african-women-artists']),
    entry('artists', 'mahmoud-said', ['EG'], '1897–1964', ['artists/baya', 'artists/ibrahim-el-salahi', 'artists/farid-belkahia', 'guides/where-to-see-african-art']),

    // Movements
    entry('movements', 'zaria-art-society', ['NG'], '1958–1962', ['artists/ben-enwonwu', 'artists/el-anatsui', 'movements/oshogbo-school', 'movements/khartoum-school']),
    entry('movements', 'oshogbo-school', ['NG'], '1962–1966', ['movements/zaria-art-society', 'music/afrobeat', 'movements/congolese-popular-painting', 'guides/african-women-artists']),
    entry('movements', 'khartoum-school', ['SD'], '1960–1975', ['artists/ibrahim-el-salahi', 'movements/casablanca-school', 'movements/zaria-art-society', 'movements/ecole-de-dakar']),
    entry('movements', 'ecole-de-dakar', ['SN'], '1960–1974', ['artists/ousmane-sow', 'movements/khartoum-school', 'music/mbalax', 'guides/african-art-fairs-and-biennales']),
    entry('movements', 'casablanca-school', ['MA'], '1962–1974', ['artists/farid-belkahia', 'movements/khartoum-school', 'artists/baya', 'music/gnawa']),
    entry('movements', 'congolese-popular-painting', ['CD'], '1970s–', ['artists/cheri-samba', 'music/congolese-rumba', 'movements/oshogbo-school', 'guides/how-to-buy-african-art']),

    // Regions: each page also lists every article from its countries.
    region('north-africa'),
    region('west-africa'),
    region('central-africa'),
    region('east-africa'),
    region('southern-africa'),

    // Music
    entry('music', 'afrobeat', ['NG'], '1970s–', ['music/afrobeats', 'music/highlife', 'movements/oshogbo-school', 'music/mbalax']),
    entry('music', 'afrobeats', ['NG', 'GH'], '2000s–', ['music/afrobeat', 'music/amapiano', 'music/highlife', 'music/congolese-rumba']),
    entry('music', 'highlife', ['GH', 'NG'], '1920s–', ['music/afrobeat', 'music/afrobeats', 'music/congolese-rumba', 'artists/el-anatsui']),
    entry('music', 'amapiano', ['ZA'], '2012–', ['music/afrobeats', 'music/semba', 'artists/esther-mahlangu', 'music/highlife']),
    entry('music', 'congolese-rumba', ['CD', 'CG'], '1940s–', ['movements/congolese-popular-painting', 'artists/cheri-samba', 'music/semba', 'music/highlife']),
    entry('music', 'mbalax', ['SN'], '1970s–', ['music/afrobeat', 'movements/ecole-de-dakar', 'music/congolese-rumba', 'artists/malick-sidibe']),
    entry('music', 'rai', ['DZ'], '1920s–', ['music/gnawa', 'artists/baya', 'music/mbalax', 'music/morna']),
    entry('music', 'gnawa', ['MA'], undefined, ['music/rai', 'artists/farid-belkahia', 'movements/casablanca-school', 'music/mbalax']),
    entry('music', 'morna', ['CV'], '19th c.–', ['music/semba', 'music/congolese-rumba', 'music/rai', 'artists/malangatana']),
    entry('music', 'semba', ['AO'], '1940s–', ['music/morna', 'music/congolese-rumba', 'music/amapiano', 'artists/malangatana']),

    // Guides
    entry('guides', 'african-art-history', [], undefined, ['art-forms/african-rock-art', 'art-forms/african-masks', 'art-forms/benin-bronzes', 'guides/contemporary-african-art'], EXPANSION),
    entry('guides', 'contemporary-african-art', [], undefined, ['guides/african-art-fairs-and-biennales', 'artists/el-anatsui', 'guides/african-women-artists', 'art-forms/african-photography'], EXPANSION),
    entry('guides', 'african-women-artists', [], undefined, ['artists/esther-mahlangu', 'artists/baya', 'artists/wangechi-mutu', 'artists/njideka-akunyili-crosby']),
    entry('guides', 'how-to-buy-african-art', [], undefined, ['guides/african-art-fairs-and-biennales', 'guides/where-to-see-african-art', 'movements/congolese-popular-painting', 'guides/african-women-artists']),
    entry('guides', 'african-art-fairs-and-biennales', [], undefined, ['guides/how-to-buy-african-art', 'guides/where-to-see-african-art', 'artists/malick-sidibe', 'movements/ecole-de-dakar']),
    entry('guides', 'where-to-see-african-art', [], undefined, ['guides/african-art-fairs-and-biennales', 'guides/african-women-artists', 'artists/el-anatsui', 'guides/how-to-buy-african-art']),
];

/**
 * Launch articles whose text changed in the expansion — each gained links to
 * the new art-form, region and guide pages — so their dates say so.
 */
const REVISED_IN_EXPANSION = [
    'artists/el-anatsui', 'artists/esther-mahlangu', 'artists/ibrahim-el-salahi', 'artists/malick-sidibe',
    'artists/seydou-keita', 'artists/ousmane-sow', 'artists/malangatana', 'artists/mahmoud-said',
    'movements/zaria-art-society', 'movements/oshogbo-school', 'movements/casablanca-school',
    'movements/congolese-popular-painting', 'music/highlife', 'music/congolese-rumba',
    'guides/african-women-artists', 'guides/how-to-buy-african-art', 'guides/african-art-fairs-and-biennales',
    'guides/where-to-see-african-art',
];
for (const e of CATALOG) if (REVISED_IN_EXPANSION.includes(entryKey(e))) e.updated = EXPANSION;

for (const e of CATALOG) {
    const original = ORIGINAL_ARTISTS[e.slug];
    if (e.collection === 'artists' && original) Object.assign(e, { qid: original.qid, media: original.media, kind: 'full' });
}

/** Years on cards: '1960–1994', '1962–' for the living, the birth year alone when a death is unrecorded. */
function lifeYears(r: Pick<RosterEntry, 'born' | 'died'>): string | undefined {
    if (r.born === null) return undefined;
    if (r.died !== null) return `${r.born}–${r.died}`;
    return r.born < new Date().getUTCFullYear() - 100 ? String(r.born) : `${r.born}–`;
}

const bornIn = (e: Entry): number | null => (e.years ? Number.parseInt(e.years, 10) || null : null);

/**
 * The page a profile's reader most likely wants next after other artists:
 * the art form of the artist's main medium, or the history or contemporary guide.
 */
function topicFor(media: Medium[] | undefined, born: number | null): string {
    const main = media?.[0];
    if (main === 'photography') return 'art-forms/african-photography';
    if (main === 'sculpture') return 'art-forms/african-sculpture';
    if (main === 'ceramics') return 'art-forms/african-pottery';
    return born !== null && born < 1945 ? 'guides/african-art-history' : 'guides/contemporary-african-art';
}

/**
 * Related articles for a roster profile: the three closest released artists
 * (same country, then shared medium, then a similar generation, then shared
 * editions), then a topic page. Computed, so each wave links itself in.
 */
function relatedForRoster(r: RosterEntry, artists: Entry[]): string[] {
    const score = (e: Entry) => {
        const born = bornIn(e);
        return (
            (e.countries.some((c) => r.countries.includes(c)) ? 8 : 0) +
            (e.media?.some((m) => r.media.includes(m)) ? 4 : 0) +
            (born !== null && r.born !== null && Math.abs(born - r.born) <= 20 ? 2 : 0) +
            (r.locales.every((l) => (e.locales ?? LOCALES).includes(l)) ? 1 : 0)
        );
    };
    const closest = artists
        .filter((e) => e.slug !== r.slug)
        .map((e) => ({ e, s: score(e) }))
        .sort((a, b) => b.s - a.s || a.e.slug.localeCompare(b.e.slug))
        .slice(0, 3)
        .map(({ e }) => entryKey(e));
    return [...closest, topicFor(r.media, r.born)];
}

const releasedRoster = ROSTER.filter((r) => isReleased(r.wave));
const rosterEntries: Entry[] = releasedRoster.map((r) => ({
    ...entry('artists', r.slug, r.countries, lifeYears(r), [], releaseDate(r.wave)),
    locales: r.locales,
    qid: r.qid,
    kind: r.kind,
    media: r.media,
}));
CATALOG.push(...rosterEntries);
{
    const artists = CATALOG.filter((e) => e.collection === 'artists');
    releasedRoster.forEach((r, i) => (rosterEntries[i].related = relatedForRoster(r, artists)));
}

/** Articles other than profiles that belong to a wave: built once it is released. */
const WAVE_ARTICLES: { wave: number; make: (published: string) => Entry }[] = [
    {
        wave: 1,
        make: (published) =>
            entry('guides', 'bang-bang-club', ['ZA'], '1990–1994', ['artists/kevin-carter', 'artists/ken-oosterbroek', 'artists/greg-marinovich', 'artists/joao-silva'], published),
    },
];
for (const { wave, make } of WAVE_ARTICLES) if (isReleased(wave)) CATALOG.push(make(releaseDate(wave)));

CATALOG.push(
    ...MUSEUMS.map((m) => ({
        ...entry('museums', m.slug, [m.country], m.opened, m.related, MUSEUMS_RELEASE),
        locales: m.locales,
        museum: { city: m.city, website: m.website, wikipedia: m.wikipedia },
    }))
);

/** Batch 10: the Dakar Biennale guide and the Dakar city guide, English and French. */
export const DAKART_RELEASE = '2026-11-01';
CATALOG.push(
    {
        ...entry('guides', 'dakar-biennale', ['SN'], undefined, [
            'guides/dakar-for-art-lovers', 'museums/museum-of-black-civilisations', 'museums/theodore-monod-museum',
            'guides/african-art-fairs-and-biennales', 'movements/ecole-de-dakar', 'artists/ousmane-sow',
        ], DAKART_RELEASE),
        locales: ['en', 'fr'],
        event: { name: "Dak'Art 2026, Biennale of Contemporary African Art", start: '2026-11-19', end: '2026-12-19', city: 'Dakar', url: 'https://biennaledakar.org/' },
    },
    {
        ...entry('guides', 'dakar-for-art-lovers', ['SN'], undefined, [
            'guides/dakar-biennale', 'museums/museum-of-black-civilisations', 'museums/theodore-monod-museum',
            'movements/ecole-de-dakar', 'artists/ousmane-sow', 'guides/where-to-see-african-art',
        ], DAKART_RELEASE),
        locales: ['en', 'fr'],
    }
);

/** Existing articles whose text gained links to the museum pages. */
const REVISED_FOR_MUSEUMS: string[] = [
    'guides/where-to-see-african-art', 'guides/african-art-fairs-and-biennales', 'guides/contemporary-african-art', 'guides/african-art-history',
    'art-forms/benin-bronzes', 'art-forms/mudcloth', 'art-forms/ethiopian-art', 'regions/southern-africa',
    'artists/ben-enwonwu', 'artists/kofi-antubam', 'artists/cheri-samba', 'artists/afewerk-tekle',
    'artists/chaibia-talal', 'artists/hassan-el-glaoui', 'artists/mahmoud-said', 'artists/adam-henein',
];

/** Existing articles whose text a wave changed (new links to its pages), so their dates say so. */
const REVISED_IN_WAVE: Record<number, string[]> = {
    1: [
        'art-forms/african-photography', 'regions/southern-africa', 'regions/east-africa',
        'guides/african-women-artists', 'guides/contemporary-african-art', 'artists/malick-sidibe', 'artists/seydou-keita',
    ],
    2: [
        'regions/southern-africa', 'guides/contemporary-african-art', 'guides/african-women-artists',
        'art-forms/shona-sculpture', 'artists/esther-mahlangu', 'artists/malangatana',
    ],
    3: [
        'guides/contemporary-african-art', 'guides/african-women-artists', 'art-forms/african-pottery', 'movements/oshogbo-school',
        'movements/zaria-art-society', 'regions/west-africa', 'artists/el-anatsui', 'artists/njideka-akunyili-crosby', 'artists/ben-enwonwu',
    ],
    4: [
        'regions/north-africa', 'movements/casablanca-school', 'guides/african-women-artists', 'guides/african-art-fairs-and-biennales',
        'art-forms/african-photography', 'artists/baya', 'artists/farid-belkahia', 'artists/leila-alaoui', 'artists/hassan-hajjaj',
    ],
    5: [
        'regions/north-africa', 'guides/african-women-artists', 'guides/where-to-see-african-art', 'movements/khartoum-school',
        'artists/mahmoud-said', 'artists/ibrahim-el-salahi',
    ],
    6: [
        'regions/east-africa', 'regions/central-africa', 'regions/west-africa', 'art-forms/african-pottery', 'art-forms/ethiopian-art',
        'art-forms/african-masks', 'guides/contemporary-african-art', 'guides/african-women-artists', 'movements/congolese-popular-painting',
        'movements/ecole-de-dakar', 'artists/ousmane-sow', 'artists/cheri-samba', 'artists/wangechi-mutu',
    ],
    7: [
        'art-forms/african-sculpture', 'art-forms/african-pottery', 'art-forms/makonde-art', 'guides/contemporary-african-art',
        'guides/african-women-artists', 'regions/east-africa',
    ],
};
for (const [wave, keys] of Object.entries(REVISED_IN_WAVE)) {
    if (!isReleased(Number(wave))) continue;
    for (const e of CATALOG) if (keys.includes(entryKey(e))) e.updated = releaseDate(Number(wave));
}

/** Profiles expanded to the length targets, and the articles linked to them, dated by their batch (expansion.ts). */
for (const { date, expanded, alsoRevised } of EXPANSION_BATCHES) {
    const keys = [...expanded.map((slug) => `artists/${slug}`), ...alsoRevised];
    for (const e of CATALOG) if (keys.includes(entryKey(e)) && date > e.updated) e.updated = date;
}

// After the waves and batches above, which set dates of their own.
for (const e of CATALOG) if (REVISED_FOR_MUSEUMS.includes(entryKey(e)) && MUSEUMS_RELEASE > e.updated) e.updated = MUSEUMS_RELEASE;

/** Batch 12: the instruments collection. Each page exists in the editions its readers are likeliest to search in. */
export const INSTRUMENTS_RELEASE = '2026-11-01';
const INSTRUMENT_ENTRIES: { slug: string; countries: CountryCode[]; locales: readonly Locale[]; related: string[] }[] = [
    {
        slug: 'kalimba',
        countries: ['ZW', 'ZA'],
        locales: ['en', 'fr', 'es', 'pt'],
        related: ['instruments/mbira', 'instruments/kora', 'instruments/djembe', 'regions/southern-africa'],
    },
    {
        slug: 'djembe',
        countries: ['ML', 'GN', 'SN'],
        locales: ['en', 'fr', 'es', 'pt'],
        related: ['instruments/balafon', 'instruments/talking-drum', 'instruments/kora', 'regions/west-africa'],
    },
    {
        slug: 'mbira',
        countries: ['ZW'],
        locales: ['en', 'fr', 'pt'],
        related: ['instruments/kalimba', 'art-forms/shona-sculpture', 'regions/southern-africa', 'instruments/kora'],
    },
    {
        slug: 'kora',
        countries: ['GM', 'ML', 'GN', 'SN'],
        locales: ['en', 'fr'],
        related: ['instruments/balafon', 'instruments/djembe', 'instruments/kalimba', 'regions/west-africa'],
    },
    {
        slug: 'balafon',
        countries: ['GN', 'ML', 'BF'],
        locales: ['en', 'fr'],
        related: ['instruments/kora', 'instruments/djembe', 'instruments/talking-drum', 'regions/west-africa'],
    },
    {
        slug: 'talking-drum',
        countries: ['NG', 'GH', 'SN'],
        locales: ['en', 'fr'],
        related: ['instruments/djembe', 'music/mbalax', 'instruments/balafon', 'regions/west-africa'],
    },
];
CATALOG.push(
    ...INSTRUMENT_ENTRIES.map((i) => ({
        ...entry('instruments', i.slug, i.countries, undefined, i.related, INSTRUMENTS_RELEASE),
        locales: i.locales,
    }))
);

/** Existing articles whose text gained links to the instrument pages. */
const REVISED_FOR_INSTRUMENTS: string[] = ['music/mbalax', 'art-forms/shona-sculpture', 'regions/west-africa', 'regions/southern-africa'];
for (const e of CATALOG) if (REVISED_FOR_INSTRUMENTS.includes(entryKey(e)) && INSTRUMENTS_RELEASE > e.updated) e.updated = INSTRUMENTS_RELEASE;

/** Existing articles whose text gained links to the Dakar guides. */
const REVISED_FOR_DAKAR: string[] = [
    'guides/african-art-fairs-and-biennales', 'guides/contemporary-african-art', 'guides/where-to-see-african-art',
    'museums/museum-of-black-civilisations', 'museums/theodore-monod-museum', 'movements/ecole-de-dakar', 'artists/ousmane-sow',
];
for (const e of CATALOG) if (REVISED_FOR_DAKAR.includes(entryKey(e)) && DAKART_RELEASE > e.updated) e.updated = DAKART_RELEASE;

/** Batch 11: existing pages with new sections or sharper titles and descriptions. Moves to the last release date of the batch. */
/** A single researched page on one adinkra symbol, with our own drawings: a test of depth over volume. */
export const SANKOFA_RELEASE = '2026-11-16';
CATALOG.push({
    ...entry('art-forms', 'sankofa', ['GH'], undefined, [
        'art-forms/adinkra-symbols', 'art-forms/kente-cloth', 'art-forms/african-textiles', 'regions/west-africa',
    ], SANKOFA_RELEASE),
    locales: ['en', 'pt'],
});
const REVISED_FOR_SANKOFA: string[] = ['art-forms/adinkra-symbols', 'art-forms/african-textiles', 'regions/west-africa'];
for (const e of CATALOG) if (REVISED_FOR_SANKOFA.includes(entryKey(e)) && SANKOFA_RELEASE > e.updated) e.updated = SANKOFA_RELEASE;

/**
 * Pages rewritten in the depth-over-volume pass after the November 2026 core
 * update (docs/content-batches.md): sources checked again, new facts, a
 * timeline, questions. Each rewrite dates its page.
 */
const REWRITTEN: Record<string, string> = {
    'guides/african-women-artists': '2026-11-30',
    'movements/oshogbo-school': '2026-11-30',
};
for (const e of CATALOG) {
    const date = REWRITTEN[entryKey(e)];
    if (date && date > e.updated) e.updated = date;
}

export const BATCH11_RELEASE = '2026-11-01';
const REVISED_IN_BATCH_11: string[] = [
    'art-forms/kente-cloth', 'art-forms/adinkra-symbols', 'art-forms/african-masks', 'art-forms/mudcloth', 'art-forms/african-pottery',
    'movements/congolese-popular-painting', 'music/highlife', 'guides/where-to-see-african-art', 'museums/museum-of-modern-egyptian-art',
];
for (const e of CATALOG) if (REVISED_IN_BATCH_11.includes(entryKey(e)) && BATCH11_RELEASE > e.updated) e.updated = BATCH11_RELEASE;

export function entryKey(entry: Pick<Entry, 'collection' | 'slug'>): string {
    return `${entry.collection}/${entry.slug}`;
}

export function entriesIn(collection: Collection): Entry[] {
    return CATALOG.filter((e) => e.collection === collection);
}

export function findEntry(collection: string, slug: string): Entry | undefined {
    return CATALOG.find((e) => e.collection === collection && e.slug === slug);
}

/** The region a country belongs to, as a slug of REGIONS. */
export function regionOf(country: CountryCode): string | undefined {
    return Object.keys(REGIONS).find((slug) => REGIONS[slug].includes(country));
}

/** Everything on the site from one region, in catalog order, the region pages themselves excluded. */
export function entriesInRegion(slug: string): Entry[] {
    const countries = REGIONS[slug] ?? [];
    return CATALOG.filter((e) => e.collection !== 'regions' && e.countries.some((c) => countries.includes(c)));
}

/** The editions an article exists in. */
export function localesOf(entry: Entry): readonly Locale[] {
    return entry.locales ?? LOCALES;
}

/** The editions of an article search engines are asked to index (index-policy.ts): the rest carry noindex. */
export function indexedLocales(entry: Entry): readonly Locale[] {
    return indexedEditions(entryPath(entry), entry.kind, localesOf(entry));
}

export function isAvailable(entry: Entry, locale: Locale): boolean {
    return localesOf(entry).includes(locale);
}

/** Public, edition-independent path of an article or a collection index. */
export function entryPath(entry: Pick<Entry, 'collection' | 'slug'>): string {
    return `/${entry.collection}/${entry.slug}`;
}

/**
 * Pages that are not articles. Every one exists in every edition. `index`
 * false keeps a page out of the sitemap and adds noindex — the thank-you page
 * after a message has nothing a searcher wants.
 *
 * `updated` is when the page's own text last changed. Hubs (the home page and
 * the collection indexes) also change whenever an article they list does; the
 * sitemap takes the later of the two.
 */
export const STATIC_PAGES: { path: string; index: boolean; updated: string; lists?: Collection[] }[] = [
    { path: '/', index: true, updated: EXPANSION, lists: [...COLLECTIONS] },
    { path: '/contact', index: true, updated: CONTACT_PAGE },
    { path: '/contact/thanks', index: false, updated: CONTACT_PAGE },
    { path: '/art-forms', index: true, updated: EXPANSION, lists: ['art-forms'] },
    { path: '/artists', index: true, updated: LAUNCH, lists: ['artists'] },
    { path: '/movements', index: true, updated: LAUNCH, lists: ['movements'] },
    { path: '/regions', index: true, updated: EXPANSION, lists: ['regions'] },
    { path: '/music', index: true, updated: LAUNCH, lists: ['music'] },
    { path: '/guides', index: true, updated: EXPANSION, lists: ['guides'] },
    { path: '/museums', index: true, updated: MUSEUMS_RELEASE, lists: ['museums'] },
    { path: '/instruments', index: true, updated: INSTRUMENTS_RELEASE, lists: ['instruments'] },
    { path: '/about', index: true, updated: EXPANSION },
    { path: '/privacy', index: true, updated: LAUNCH },
];

type ListedPath = { path: string; updated: string; locales: readonly Locale[] };

/**
 * Every public path that may be indexed, edition-independent, with the editions
 * it exists in. Hubs are dated by their wave's release.
 */
function publicPaths(articleLocales: (entry: Entry) => readonly Locale[]): ListedPath[] {
    const pages = STATIC_PAGES.filter((p) => p.index).map((page) => {
        const listed = CATALOG.filter((e) => page.lists?.includes(e.collection)).map((e) => e.updated);
        return { path: page.path, updated: [page.updated, ...listed].sort().at(-1)!, locales: LOCALES };
    });
    const articles = CATALOG.map((e) => ({ path: entryPath(e), updated: e.updated, locales: articleLocales(e) }));
    const hubs = releasedHubs().map((h) => ({ path: hubPath(h), updated: releaseDate(h.wave), locales: h.locales }));
    return [...pages, ...articles, ...hubs];
}

/**
 * What the sitemap lists: every public path in the editions search engines are
 * asked to index. A short profile kept out of the index (index-policy.ts) is
 * left out, or listed only in the editions that keep their place.
 */
export function indexablePaths(): ListedPath[] {
    return publicPaths(indexedLocales).filter((p) => p.locales.length > 0);
}

/** Paths that exist in only some editions; every other page exists in all five. For the language switcher. */
export function partialEditions(): Record<string, Locale[]> {
    const partial: Record<string, Locale[]> = {};
    for (const { path, locales } of publicPaths(localesOf)) if (locales.length < LOCALES.length) partial[path] = [...locales];
    return partial;
}

