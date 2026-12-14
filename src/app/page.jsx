import HomeView from './HomeView';
import { getAllArticles, hasVideos, pillarFor } from '@/lib/articles';

// Server wrapper for the homepage. Reads the newest articles at build time and
// hands the view only what the cards need (not the article bodies).
export default function Home() {
  const all = getAllArticles();
  const latest = all.slice(0, 3).map((a) => ({
    slug: a.slug,
    title: a.title,
    description: a.description,
    pillar: a.pillar,
    pillarInfo: pillarFor(a.pillar),
    publishedAt: a.publishedAt,
    readingMinutes: a.readingMinutes,
    image: a.image,
    imageAlt: a.imageAlt,
    draft: a.draft,
  }));
  return <HomeView latest={latest} navFlags={{ showArticles: all.length > 0, showWatch: hasVideos() }} />;
}
