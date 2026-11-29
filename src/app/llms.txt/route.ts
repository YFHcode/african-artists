import { CATALOG, COLLECTIONS, entryPath, indexedLocales } from '@/content/catalog';
import { hubPath, releasedHubs } from '@/content/hubs';
import { getArticle, getHubPage } from '@/lib/content';
import { absoluteUrl } from '@/lib/site';

/**
 * /llms.txt — a plain summary of the site and its pages for language-model
 * tools. Generated from the catalog at build time, so every URL in it is a
 * page that exists; nothing is a pattern or a placeholder.
 */
export const dynamic = 'force-static';

const HEADINGS: Record<(typeof COLLECTIONS)[number], string> = {
    'art-forms': 'Art forms and traditions',
    artists: 'Artist profiles',
    movements: 'Art movements and schools',
    regions: 'African art by region',
    music: 'Music genres',
    instruments: 'African musical instruments',
    guides: 'Guides',
    museums: 'Museums in Africa',
};

export function GET() {
    const sections = COLLECTIONS.map((collection) => {
        // Only pages search engines are asked to index (content/index-policy.ts).
        const lines = CATALOG.filter((e) => e.collection === collection && indexedLocales(e).includes('en')).map((entry) => {
            const article = getArticle('en', entry.collection, entry.slug)!;
            return `- [${article.label}](${absoluteUrl(entryPath(entry))}): ${article.description}`;
        });
        return `## ${HEADINGS[collection]}\n\n${lines.join('\n')}`;
    });
    const hubs = releasedHubs().map((hub) => {
        const page = getHubPage('en', hub);
        return `- [${page.label}](${absoluteUrl(hubPath(hub))}): ${page.description}`;
    });
    if (hubs.length > 0) sections.push(`## Lists of artists by country and medium\n\n${hubs.join('\n')}`);

    const body = `# AfricanArtists.com

> An independent guide to African art — masks, sculpture, textiles, rock art and photography, modern and contemporary artists, art movements, regions, museums — and the music and musical instruments of Africa, published in English, French, Spanish, Portuguese and Arabic.

Pages exist in up to five editions (every page in English; some artist profiles and lists in fewer languages): English at ${absoluteUrl('/')}, and French, Spanish, Portuguese and Arabic under ${absoluteUrl('/fr')}, ${absoluteUrl('/es')}, ${absoluteUrl('/pt')} and ${absoluteUrl('/ar')} with the same path after the language folder.

- [About this guide](${absoluteUrl('/about')}): who publishes it, sources and corrections.
- [Contact](${absoluteUrl('/contact')}): corrections, questions and partnerships.

${sections.join('\n\n')}
`;

    return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
