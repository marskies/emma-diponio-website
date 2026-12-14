import Link from 'next/link';
import PageShell, { PageHero } from '@/components/PageShell';
import Disclaimer from '@/components/Disclaimer';
import ArticleCard from '@/components/ArticleCard';
import { JsonLd, collectionGraph } from '@/lib/schema';
import { P, F } from '@/lib/brand';
import { SITE, EDITORIAL } from '@/lib/site';
import { getAllArticles, getActivePillars, pillarFor } from '@/lib/articles';

const TITLE = 'Imaging and Longevity Medicine, Explained';
const DESCRIPTION =
  'Plain-language articles on scans, lab markers and longevity claims, written from published research and medically reviewed by radiologist Dr. Emma DiPonio, MD.';

export const metadata = {
  title: `${EDITORIAL.blogName}: ${TITLE}`,
  description: DESCRIPTION,
  alternates: {
    canonical: '/articles',
    types: { 'application/rss+xml': [{ url: '/articles/feed.xml', title: `${SITE.name}: ${EDITORIAL.blogName}` }] },
  },
  openGraph: {
    type: 'website',
    title: `${EDITORIAL.blogName} | ${SITE.name}`,
    description: DESCRIPTION,
    url: '/articles',
    siteName: SITE.name,
  },
  twitter: { card: 'summary_large_image', title: `${EDITORIAL.blogName} | ${SITE.name}`, description: DESCRIPTION },
};

export default function ArticlesIndex() {
  const articles = getAllArticles();
  const pillars = getActivePillars();
  const [first, ...rest] = articles;
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: EDITORIAL.blogName, href: '/articles' },
  ];

  return (
    <PageShell>
      <JsonLd data={collectionGraph({ path: '/articles', name: `${EDITORIAL.blogName}: ${TITLE}`, description: DESCRIPTION, articles, crumbs })} />

      <PageHero eyebrow={EDITORIAL.blogName} title="Imaging and longevity medicine, explained." lede={EDITORIAL.blogLede} />

      <section className="section-sm" style={{ background: P.cream }}>
        <div className="wrap">
          {pillars.length > 0 && (
            <nav aria-label="Browse by series" className="series-nav">
              <span aria-current="page" className="series-chip series-chip--on">All</span>
              {pillars.map((p) => (
                <Link key={p.slug} href={`/articles/series/${p.slug}`} className="series-chip">{p.name}</Link>
              ))}
            </nav>
          )}

          {articles.length === 0 ? (
            <p className="body" style={{ color: P.mid, maxWidth: '560px' }}>
              The first articles are being written and medically reviewed now.
            </p>
          ) : (
            <>
              <h2 className="visually-hidden">Latest articles</h2>
              <div style={{ marginBottom: '28px' }}>
                <ArticleCard article={first} pillar={pillarFor(first.pillar)} large />
              </div>
              {rest.length > 0 && (
                <div className="article-grid">
                  {rest.map((a) => (
                    <ArticleCard key={a.slug} article={a} pillar={pillarFor(a.pillar)} />
                  ))}
                </div>
              )}
            </>
          )}

          <Disclaimer />
          <p className="small" style={{ color: P.light, fontFamily: F.b }}>
            <a href="/articles/feed.xml" style={{ color: P.gold, textDecoration: 'none' }}>RSS feed</a>
          </p>
        </div>
      </section>
    </PageShell>
  );
}
