/**
 * Which pages we ask search engines to index.
 *
 * Google's November 2026 core update (10–24 November) cut the site's average
 * position from about 24 to about 75, across every section at once: a
 * judgement on the site as a whole, not on single pages. The pages most likely
 * to weigh it down are the short artist profiles (kind 'short' in roster.ts):
 * 200–430 words, with a generated facts box, mostly retelling what Wikipedia
 * says. From 29 November 2026 they stay on the site for readers, linked as
 * before, but carry noindex and leave the sitemap and the hreflang clusters.
 *
 * The exception is a page Search Console shows people already finding and
 * clicking: it keeps its place, in the editions listed. Add a page here only
 * on that evidence, and when a short profile is rewritten as a full one it
 * leaves the rule by itself (kind 'full').
 *
 * Free of runtime imports so the tests can load it.
 */

import type { Locale } from '../lib/i18n.ts';

/**
 * Short profiles with at least one click from Google search, in the editions
 * that had it (Search Console export, 6 Oct–27 Nov 2026: 19 pages of 14 profiles,
 * 29 of the site's 132 clicks).
 */
export const PROVEN_SHORT_PROFILES: Record<string, readonly Locale[]> = {
    '/artists/austin-stevens': ['en', 'pt'],
    '/artists/bachir-yelles': ['en'],
    '/artists/breyten-breytenbach': ['es'],
    '/artists/coert-steynberg': ['en'],
    '/artists/effat-nagy': ['ar'],
    '/artists/el-seed': ['es'],
    '/artists/kofi-antubam': ['en'],
    '/artists/mahjoubi-aherdane': ['ar', 'es'],
    '/artists/mohamed-maradji': ['ar', 'en', 'fr'],
    '/artists/mohamed-mrabet': ['en', 'fr'],
    '/artists/nnenna-okore': ['fr'],
    '/artists/ntare-mwine': ['en'],
    '/artists/uche-okeke': ['en'],
    '/artists/zoubeir-turki': ['es'],
};

/** The editions of an article we ask search engines to index: all it exists in, or fewer for a short profile. */
export function indexedEditions(path: string, kind: 'full' | 'short' | undefined, editions: readonly Locale[]): readonly Locale[] {
    if (kind !== 'short') return editions;
    const proven = PROVEN_SHORT_PROFILES[path] ?? [];
    return editions.filter((locale) => proven.includes(locale));
}
