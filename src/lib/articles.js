import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { PILLARS, SITE, EDITORIAL } from './site';
import { renderMarkdown } from './markdown';

// ---------------------------------------------------------------------------
// ARTICLES
//
// One Markdown file per article in /content/articles. The file name is the
// URL: content/articles/what-a-calcium-score-tells-you.md is served at
// /articles/what-a-calcium-score-tells-you. See content/README.md for every
// field.
//
// PUBLISHING RULE (enforced here and by scripts/check-articles.mjs):
// an article is live only when `status: published` AND `reviewedAt` is set,
// meaning Emma has read and approved it. Everything else is a draft.
//
// Drafts never reach the live site. They do appear on Vercel preview
// deployments and in `npm run dev`, with a "Draft" banner and noindex, so
// Emma can review them in place.
//
// NOTE ON CASE FILES: anything in the `cases` series must be de-identified to
// the Safe Harbor standard before it goes in /content. No dates of service, no
// ages over 89, no geography finer than state, no images that carry burned-in
// DICOM headers. This repo is public.
//
// Server-only: this file reads the disk at build time. Never import it from a
// 'use client' component; pass the data down as props instead.
// ---------------------------------------------------------------------------

const DIR = path.join(process.cwd(), 'content', 'articles');

export const SHOW_DRAFTS =
  process.env.VERCEL_ENV === 'preview' ||
  process.env.NODE_ENV === 'development' ||
  process.env.SHOW_DRAFTS === '1';

const toISO = (v) => {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};

function load(file) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  const { data, content } = matter(raw);
  const slug = file.replace(/\.md$/, '');
  const { html, toc, words } = renderMarkdown(content, SITE.url);

  const reviewedAt = toISO(data.reviewedAt);
  const isLive = data.status === 'published' && Boolean(reviewedAt);

  return {
    slug,
    title: data.title || slug,
    seoTitle: data.seoTitle || null,
    description: data.description || '',
    pillar: data.series || null,
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    status: data.status || 'draft',
    draft: !isLive,
    publishedAt: toISO(data.publishedAt),
    updatedAt: toISO(data.updatedAt),
    reviewedAt,
    reviewedBy: data.reviewedBy || EDITORIAL.reviewer.name,
    image: data.image || null,
    imageAlt: data.imageAlt || '',
    imageCredit: data.imageCredit || null,
    youtubeId: data.youtubeId || '',
    videoTitle: data.videoTitle || null,
    duration: data.duration || null,
    deidentified: data.deidentified === true,
    faqs: Array.isArray(data.faqs) ? data.faqs : [],
    sources: Array.isArray(data.sources) ? data.sources : [],
    html,
    toc,
    words,
    readingMinutes: Math.max(1, Math.round(words / 230)),
  };
}

let cache = null;
function everything() {
  if (cache) return cache;
  const files = fs.existsSync(DIR)
    ? fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    : [];
  cache = files.map(load);
  return cache;
}

// Newest first. A draft with no publish date sorts to the top on previews.
const byDate = (a, b) =>
  String(b.publishedAt || '9999-12-31').localeCompare(String(a.publishedAt || '9999-12-31'));

/** Articles visible in this build: live ones, plus drafts on previews. */
export const getAllArticles = () =>
  everything().filter((a) => !a.draft || SHOW_DRAFTS).sort(byDate);

/** Live articles only, regardless of environment (sitemap, feed). */
export const getLiveArticles = () => everything().filter((a) => !a.draft).sort(byDate);

export const getArticle = (slug) =>
  getAllArticles().find((a) => a.slug === slug) || null;

export const getArticlesByPillar = (pillarSlug) =>
  getAllArticles().filter((a) => a.pillar === pillarSlug);

/** Articles that have a video, for /watch. */
export const getVideoArticles = () => getAllArticles().filter((a) => a.youtubeId);

export const pillarFor = (slug) => PILLARS.find((p) => p.slug === slug) || null;

/** Series that have at least one visible article. */
export const getActivePillars = () =>
  PILLARS.filter((p) => getAllArticles().some((a) => a.pillar === p.slug));

/** Up to `n` other articles: same series first, then the newest. */
export function getRelated(article, n = 3) {
  const others = getAllArticles().filter((a) => a.slug !== article.slug);
  const same = others.filter((a) => a.pillar === article.pillar);
  const rest = others.filter((a) => a.pillar !== article.pillar);
  return [...same, ...rest].slice(0, n);
}

/** What /watch and the nav need to know: is there any video yet? */
export const hasVideos = () => getVideoArticles().length > 0;
