import Link from 'next/link';
import SeriesGlyph from '@/components/SeriesGlyph';
import { P, F } from '@/lib/brand';

// Card for the blog index, series pages and "Keep reading".
//
// Covers are drawn in CSS from the series, so every article has one without a
// photo. If an article sets `image`, that photo is used instead.

export const formatDate = (iso) =>
  iso
    ? new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
    : '';

export function ArticleCover({ article, pillar, large = false }) {
  if (article.image) {
    return (
      <div className="article-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={article.image} alt={article.imageAlt || ''} loading="lazy" decoding="async" />
      </div>
    );
  }
  return (
    <div className="article-cover article-cover--drawn" aria-hidden="true">
      <span className="article-cover__glyph">
        <SeriesGlyph series={article.pillar} size={large ? 150 : 112} opacity={0.5} />
      </span>
      <span className="article-cover__label">{pillar ? pillar.name : 'Article'}</span>
    </div>
  );
}

export default function ArticleCard({ article, pillar, headingLevel = 3, large = false }) {
  const H = `h${headingLevel}`;
  return (
    <Link href={`/articles/${article.slug}`} className={`article-card${large ? ' article-card--large' : ''}`}>
      <ArticleCover article={article} pillar={pillar} large={large} />
      <div className="article-card__body">
        <p className="article-card__eyebrow">
          {pillar ? pillar.name : 'Article'}
          {article.draft && <span className="draft-tag">Draft</span>}
        </p>
        <H className="article-card__title" style={{ fontFamily: F.d, color: P.navy }}>{article.title}</H>
        {article.description && <p className="article-card__desc">{article.description}</p>}
        <p className="article-card__meta">
          {article.publishedAt ? formatDate(article.publishedAt) : 'Not yet published'}
          {' · '}
          {article.readingMinutes} min read
        </p>
      </div>
    </Link>
  );
}
