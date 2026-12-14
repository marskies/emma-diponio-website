import { SITE, REVIEW_OFFER, PILLARS } from '@/lib/site';
import { getLiveArticles } from '@/lib/articles';

// Live pages only. Drafts never appear here, even on previews.
export default function sitemap() {
  const now = new Date();
  const live = getLiveArticles();
  const newest = live[0] ? new Date(live[0].updatedAt || live[0].reviewedAt || live[0].publishedAt) : now;

  const staticRoutes = [
    { url: `${SITE.url}/`, changeFrequency: 'monthly', priority: 1.0, lastModified: now },
    { url: `${SITE.url}/for-clinics`, changeFrequency: 'monthly', priority: 0.9, lastModified: now },
    ...(live.length
      ? [{ url: `${SITE.url}/articles`, changeFrequency: 'weekly', priority: 0.8, lastModified: newest }]
      : []),
    // Only list /watch once a video is on it.
    ...(live.some((a) => a.youtubeId)
      ? [{ url: `${SITE.url}/watch`, changeFrequency: 'weekly', priority: 0.6, lastModified: now }]
      : []),
    ...(REVIEW_OFFER.live
      ? [{ url: `${SITE.url}/start`, changeFrequency: 'monthly', priority: 0.9, lastModified: now }]
      : []),
  ];

  const series = PILLARS.filter((p) => live.some((a) => a.pillar === p.slug)).map((p) => {
    const inSeries = live.filter((a) => a.pillar === p.slug);
    const latest = inSeries[0];
    return {
      url: `${SITE.url}/articles/series/${p.slug}`,
      lastModified: new Date(latest.updatedAt || latest.reviewedAt || latest.publishedAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    };
  });

  const articles = live.map((a) => ({
    url: `${SITE.url}/articles/${a.slug}`,
    lastModified: new Date(a.updatedAt || a.reviewedAt || a.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
    images: [`${SITE.url}/articles/${a.slug}/opengraph-image`],
  }));

  return [...staticRoutes, ...series, ...articles];
}
