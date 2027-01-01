import { listFormulas, taxonomy } from '@xformula/formulas';
import { localizedUrl } from '@/lib/seo';

export const dynamic = 'force-static';

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function GET() {
  const paths = [
    '/',
    '/about/',
    '/favorites/',
    '/download/',
    ...taxonomy.subjects.map((subject) => `/s/${subject.slug}/`),
    ...taxonomy.categories.map((category) => `/s/${category.subject}/${category.slug}/`),
    ...listFormulas().map((formula) => `/f/${formula.id}/`),
  ];
  const urls = paths
    .map((path) => `  <url><loc>${escapeXml(localizedUrl(path, 'en'))}</loc></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
