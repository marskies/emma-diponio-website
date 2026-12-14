import { renderShareImage, OG_SIZE } from '@/lib/ogImage';
import { getAllArticles, getArticle, pillarFor } from '@/lib/articles';

// Share image for each article, made at build time from its title and series.
export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Article by Dr. Emma DiPonio, MD';
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }) {
  const article = getArticle(params.slug);
  const pillar = article ? pillarFor(article.pillar) : null;
  return renderShareImage({
    eyebrow: pillar ? pillar.name : 'Articles',
    title: article ? article.title : 'Articles',
  });
}
