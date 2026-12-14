import { SITE, EDITORIAL } from '@/lib/site';
import { getLiveArticles, pillarFor } from '@/lib/articles';

// RSS feed of live articles (never drafts, even on previews). Feed readers,
// newsletter tools and some search engines pick new articles up from here.
export const dynamic = 'force-static';

const esc = (s) =>
  String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cdata = (s) => `<![CDATA[${String(s || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString();

export function GET() {
  const articles = getLiveArticles();
  const items = articles
    .map((a) => {
      const url = `${SITE.url}/articles/${a.slug}`;
      const pillar = pillarFor(a.pillar);
      return `    <item>
      <title>${esc(a.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      ${a.publishedAt ? `<pubDate>${rfc822(a.publishedAt)}</pubDate>` : ''}
      <dc:creator>${esc(EDITORIAL.reviewer.name)}</dc:creator>
      ${pillar ? `<category>${esc(pillar.name)}</category>` : ''}
      <description>${esc(a.description)}</description>
      <content:encoded>${cdata(a.html)}</content:encoded>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${esc(`${SITE.name}: ${EDITORIAL.blogName}`)}</title>
    <link>${SITE.url}/articles</link>
    <atom:link href="${SITE.url}/articles/feed.xml" rel="self" type="application/rss+xml" />
    <description>${esc(EDITORIAL.blogTagline)}</description>
    <language>en-us</language>
    ${articles[0]?.publishedAt ? `<lastBuildDate>${rfc822(articles[0].updatedAt || articles[0].publishedAt)}</lastBuildDate>` : ''}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
