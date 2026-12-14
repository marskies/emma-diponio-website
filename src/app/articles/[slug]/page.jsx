import { notFound } from 'next/navigation';
import Link from 'next/link';
import PageShell from '@/components/PageShell';
import Disclaimer from '@/components/Disclaimer';
import VideoEmbed from '@/components/VideoEmbed';
import Breadcrumbs from '@/components/Breadcrumbs';
import AuthorBox from '@/components/AuthorBox';
import ArticleCard, { formatDate } from '@/components/ArticleCard';
import { JsonLd, articleGraph } from '@/lib/schema';
import { P, F } from '@/lib/brand';
import { SITE, EDITORIAL } from '@/lib/site';
import { getAllArticles, getArticle, getRelated, pillarFor } from '@/lib/articles';

// Statically generated at build time: the full article is in the HTML the
// crawler receives, with real per-page titles, descriptions and share images.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export function generateMetadata({ params }) {
  const article = getArticle(params.slug);
  if (!article) return {};
  const pillar = pillarFor(article.pillar);
  const path = `/articles/${article.slug}`;
  const modified = article.updatedAt || article.reviewedAt || article.publishedAt;

  return {
    title: article.seoTitle || article.title,
    description: article.description,
    keywords: article.keywords.length ? article.keywords : undefined,
    alternates: {
      canonical: path,
      types: { 'application/rss+xml': [{ url: '/articles/feed.xml', title: `${SITE.name}: ${EDITORIAL.blogName}` }] },
    },
    // Drafts only exist on previews, and must never be indexed.
    robots: article.draft
      ? { index: false, follow: false }
      : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    authors: [{ name: EDITORIAL.reviewer.name, url: EDITORIAL.reviewer.url }],
    openGraph: {
      type: 'article',
      title: article.seoTitle || article.title,
      description: article.description,
      url: path,
      siteName: SITE.name,
      publishedTime: article.publishedAt || undefined,
      modifiedTime: modified || undefined,
      authors: [EDITORIAL.reviewer.name],
      section: pillar ? pillar.name : undefined,
      tags: article.keywords.length ? article.keywords : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.seoTitle || article.title,
      description: article.description,
    },
  };
}

export default function ArticlePage({ params }) {
  const article = getArticle(params.slug);
  if (!article) notFound();

  const pillar = pillarFor(article.pillar);
  const related = getRelated(article, 3);
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: EDITORIAL.blogName, href: '/articles' },
    ...(pillar ? [{ name: pillar.name, href: `/articles/series/${pillar.slug}` }] : []),
    { name: article.title, href: `/articles/${article.slug}` },
  ];
  const imageUrl = article.image
    ? (article.image.startsWith('http') ? article.image : `${SITE.url}${article.image}`)
    : `${SITE.url}/articles/${article.slug}/opengraph-image`;
  const updated = article.updatedAt && article.updatedAt !== article.publishedAt ? article.updatedAt : null;

  // If the article opens with a callout (the one-paragraph answer), show it
  // before the table of contents: readers get the answer first, and it is the
  // passage Google is most likely to lift into a featured snippet.
  const leadMatch = article.html.match(/^\s*<aside class="callout">[\s\S]*?<\/aside>\n?/);
  const leadHtml = leadMatch ? leadMatch[0] : '';
  const bodyHtml = leadMatch ? article.html.slice(leadMatch[0].length) : article.html;

  return (
    <PageShell>
      <JsonLd data={articleGraph(article, { pillarName: pillar?.name, crumbs, imageUrl })} />

      {article.draft && (
        <div role="status" className="draft-banner">
          Draft. Not yet medically reviewed. Only visible on previews, never on the live site.
        </div>
      )}

      <article className="section-sm" style={{ background: P.cream, paddingTop: '28px' }}>
        <div className="wrap" style={{ maxWidth: '780px' }}>
          <Breadcrumbs items={crumbs} />

          <header style={{ margin: '22px 0 28px' }}>
            {pillar && (
              <p style={{ fontFamily: F.b, fontSize: '11px', letterSpacing: '3px', textTransform: 'uppercase', color: P.gold, margin: '0 0 12px' }}>
                <Link href={`/articles/series/${pillar.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  {pillar.name}
                </Link>
              </p>
            )}

            <h1 className="h1" style={{ fontFamily: F.d, color: P.navy, margin: '0 0 14px', fontSize: 'clamp(28px, 4.6vw, 42px)' }}>
              {article.title}
            </h1>

            <p className="article-dek">{article.description}</p>

            <p className="article-byline">
              <span>
                By <Link href={EDITORIAL.reviewer.url}>{EDITORIAL.reviewer.name}</Link>
              </span>
              {article.reviewedAt && (
                <span>Medically reviewed <time dateTime={article.reviewedAt}>{formatDate(article.reviewedAt)}</time></span>
              )}
              {article.publishedAt && (
                <span>Published <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time></span>
              )}
              {updated && <span>Updated <time dateTime={updated}>{formatDate(updated)}</time></span>}
              <span>{article.readingMinutes} min read</span>
            </p>
          </header>

          {article.image && (
            <figure style={{ margin: '0 0 32px' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={article.image} alt={article.imageAlt || ''} fetchPriority="high" style={{ width: '100%', borderRadius: '4px' }} />
              {article.imageCredit && <figcaption className="small" style={{ color: P.light, marginTop: '8px' }}>{article.imageCredit}</figcaption>}
            </figure>
          )}

          {article.youtubeId && (
            <div style={{ margin: '0 0 32px' }}>
              <VideoEmbed youtubeId={article.youtubeId} title={article.videoTitle || article.title} />
            </div>
          )}

          {leadHtml && <div className="prose" style={{ marginBottom: '32px' }} dangerouslySetInnerHTML={{ __html: leadHtml }} />}

          {article.toc.length >= 3 && (
            <nav aria-label="In this article" className="toc">
              <p className="toc__label">In this article</p>
              <ol>
                {article.toc.map((h) => (
                  <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
                ))}
              </ol>
            </nav>
          )}

          <div className="prose" dangerouslySetInnerHTML={{ __html: bodyHtml }} />

          {article.faqs.length > 0 && (
            <section aria-labelledby="faq" style={{ marginTop: '48px' }}>
              <h2 id="faq" className="h2" style={{ fontFamily: F.d, color: P.navy, margin: '0 0 20px', fontSize: 'clamp(22px, 3.4vw, 30px)' }}>
                Common questions
              </h2>
              <div style={{ display: 'grid', gap: '2px' }}>
                {article.faqs.map((f) => (
                  <details key={f.q} className="faq">
                    <summary>{f.q}</summary>
                    <p className="body" style={{ color: P.mid, margin: '12px 0 0' }}>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {article.sources.length > 0 && (
            <section aria-labelledby="sources" className="sources">
              <h2 id="sources">Sources</h2>
              <ol>
                {article.sources.map((s, i) => (
                  <li key={s.url || s.title} id={`source-${i + 1}`}>
                    {s.authors && <>{s.authors}. </>}
                    {s.url ? (
                      <a href={s.url} target="_blank" rel="noopener">{s.title}</a>
                    ) : (
                      s.title
                    )}
                    {s.publisher && <>. <em>{s.publisher}</em></>}
                    {s.year && <>. {s.year}</>}
                    {s.detail && <>;{s.detail}</>}
                    .
                  </li>
                ))}
              </ol>
            </section>
          )}

          <AuthorBox reviewedAt={article.reviewedAt} />

          <Disclaimer />
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="keep-reading" className="section-sm" style={{ background: P.ivory, paddingTop: '48px' }}>
          <div className="wrap">
            <h2 id="keep-reading" className="h2" style={{ fontFamily: F.d, color: P.navy, margin: '0 0 24px', fontSize: 'clamp(22px, 3.4vw, 30px)' }}>
              Keep reading
            </h2>
            <div className="article-grid">
              {related.map((a) => (
                <ArticleCard key={a.slug} article={a} pillar={pillarFor(a.pillar)} />
              ))}
            </div>
            <p className="small" style={{ marginTop: '28px' }}>
              <Link href="/articles" style={{ color: P.gold, textDecoration: 'none' }}>All articles →</Link>
            </p>
          </div>
        </section>
      )}
    </PageShell>
  );
}
