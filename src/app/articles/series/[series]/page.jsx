import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageShell, { PageHero } from '@/components/PageShell';
import Disclaimer from '@/components/Disclaimer';
import ArticleCard from '@/components/ArticleCard';
import Breadcrumbs from '@/components/Breadcrumbs';
import { JsonLd, collectionGraph } from '@/lib/schema';
import { P } from '@/lib/brand';
import { SITE, EDITORIAL } from '@/lib/site';
import { getActivePillars, getArticlesByPillar, pillarFor } from '@/lib/articles';

// One hub page per series that has articles. A series with nothing in it
// yet has no page (an empty page is thin content).
export const dynamicParams = false;

export function generateStaticParams() {
  return getActivePillars().map((p) => ({ series: p.slug }));
}

export function generateMetadata({ params }) {
  const pillar = pillarFor(params.series);
  if (!pillar) return {};
  const path = `/articles/series/${pillar.slug}`;
  return {
    title: pillar.seoTitle || pillar.name,
    description: pillar.intro || pillar.blurb,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      title: `${pillar.seoTitle || pillar.name} | ${SITE.name}`,
      description: pillar.intro || pillar.blurb,
      url: path,
      siteName: SITE.name,
      images: [{ url: '/articles/opengraph-image', width: 1200, height: 630, alt: `${EDITORIAL.blogName} by ${SITE.name}` }],
    },
    twitter: { card: 'summary_large_image', images: ['/articles/opengraph-image'] },
  };
}

export default function SeriesPage({ params }) {
  const pillar = pillarFor(params.series);
  const articles = pillar ? getArticlesByPillar(pillar.slug) : [];
  if (!pillar || articles.length === 0) notFound();

  const others = getActivePillars().filter((p) => p.slug !== pillar.slug);
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: EDITORIAL.blogName, href: '/articles' },
    { name: pillar.name, href: `/articles/series/${pillar.slug}` },
  ];

  return (
    <PageShell>
      <JsonLd data={collectionGraph({ path: `/articles/series/${pillar.slug}`, name: pillar.seoTitle || pillar.name, description: pillar.intro || pillar.blurb, articles, crumbs })} />

      <PageHero eyebrow={`${EDITORIAL.blogName} · Series`} title={pillar.name} lede={pillar.intro || pillar.blurb}>
        <Breadcrumbs items={crumbs} onDark />
      </PageHero>

      <section className="section-sm" style={{ background: P.cream }}>
        <div className="wrap">
          <nav aria-label="Browse by series" className="series-nav">
            <Link href="/articles" className="series-chip">All</Link>
            <span aria-current="page" className="series-chip series-chip--on">{pillar.name}</span>
            {others.map((p) => (
              <Link key={p.slug} href={`/articles/series/${p.slug}`} className="series-chip">{p.name}</Link>
            ))}
          </nav>

          <h2 className="visually-hidden">{pillar.name} articles</h2>
          <div className="article-grid">
            {articles.map((a) => (
              <ArticleCard key={a.slug} article={a} pillar={pillar} />
            ))}
          </div>

          <Disclaimer />
        </div>
      </section>
    </PageShell>
  );
}
