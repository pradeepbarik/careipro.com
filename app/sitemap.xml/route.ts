import { getServiceAvailableCities } from '@/lib/hooks/index';

/**
 * Sitemap index: one child sitemap per serviceable city, served by
 * app/city-sitemap via the `/:state/:city.xml` rewrite in next.config.mjs.
 * Next's MetadataRoute.Sitemap cannot emit <sitemapindex>, hence a route handler.
 */
const baseUrl = 'https://careipro.com';

const slug = (value: string) => value.trim().toLowerCase().replace(/\s+/g, '-');

const escapeXml = (value: string) =>
    value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET() {
    const { data } = await getServiceAvailableCities();
    const cities = Object.values(data || {})
        .flat()
        .filter((city) => city.is_serviceable === 1 && city.state && city.name);

    const seen = new Set<string>();
    const lastmod = new Date().toISOString();
    const entries = cities
        .map((city) => `${baseUrl}/${slug(city.state)}/${slug(city.name)}.xml`)
        .filter((loc) => (seen.has(loc) ? false : (seen.add(loc), true)))
        .map((loc) => `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </sitemap>`)
        .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>`;

    return new Response(xml, {
        headers: { 'Content-Type': 'application/xml' },
    });
}
