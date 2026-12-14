// Pre-build article check.
//
// FAILS the build when an article would go live without what a medical
// article needs:
//   - status: published without Emma's review date (reviewedAt)
//   - no sources, or a [^n] citation with no matching source
//   - a Case Files article not marked de-identified
//   - a bad file name, unknown series, or missing title/description
//
// WARNS (build continues) on search-quality issues: title or description
// length, very short articles, and sources listed but never cited.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import matter from 'gray-matter';

const DIR = new URL('../content/articles/', import.meta.url);
const SITE_SRC = readFileSync(new URL('../src/lib/site.js', import.meta.url), 'utf8');
const SERIES = [...SITE_SRC.matchAll(/slug:\s*'([a-z-]+)'/g)].map((m) => m[1]);
const TITLE_SUFFIX = ' | Dr. Emma DiPonio, MD';

const RED = '\x1b[31m', YEL = '\x1b[33m', GRN = '\x1b[32m', OFF = '\x1b[0m';
const errors = [];
const warnings = [];
const today = new Date().toISOString().slice(0, 10);
const iso = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v ? String(v) : '');

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_')) : [];
let live = 0;
let drafts = 0;
const titles = new Map();

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const where = `content/articles/${file}`;
  const { data, content } = matter(readFileSync(new URL(file, DIR), 'utf8'));
  const err = (m) => errors.push(`${where}: ${m}`);
  const warn = (m) => warnings.push(`${where}: ${m}`);

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    err('file name must be lowercase words joined by hyphens, 80 characters at most (it becomes the URL)');
  }
  if (!data.title) err('missing title');
  if (!data.description) err('missing description');
  if (!SERIES.includes(data.series)) err(`series must be one of: ${SERIES.join(', ')}`);
  if (!['draft', 'published'].includes(data.status)) err('status must be draft or published');

  const isPublished = data.status === 'published';
  const reviewedAt = iso(data.reviewedAt);
  const publishedAt = iso(data.publishedAt);
  const sources = Array.isArray(data.sources) ? data.sources : [];

  // Citations must point at a real source.
  const cited = new Set([...content.matchAll(/\[\^(\d{1,2})\]/g)].map((m) => Number(m[1])));
  for (const n of cited) {
    if (n < 1 || n > sources.length) err(`cites [^${n}] but there are only ${sources.length} sources`);
  }
  sources.forEach((s, i) => {
    if (!s || !s.title) err(`source ${i + 1} has no title`);
    if (isPublished && s && !s.url) err(`source ${i + 1} has no url`);
    if (!cited.has(i + 1)) warn(`source ${i + 1} is listed but never cited in the text`);
  });

  if (isPublished) {
    if (!reviewedAt) err('status is published but reviewedAt is empty: Dr. DiPonio has to review it first');
    if (reviewedAt && reviewedAt > today) err(`reviewedAt ${reviewedAt} is in the future`);
    if (!publishedAt) err('status is published but publishedAt is empty');
    if (sources.length === 0) err('a published article needs at least one source');
    if (data.series === 'cases' && data.deidentified !== true) {
      err('Case Files articles must set deidentified: true (Safe Harbor) before publishing. This repo is public.');
    }
  }

  // Search-quality warnings.
  const seoTitle = String(data.seoTitle || data.title || '');
  if ((seoTitle + TITLE_SUFFIX).length > 70) {
    warn(`title tag is ${(seoTitle + TITLE_SUFFIX).length} characters with the site name; Google shows about 60. Add a shorter seoTitle`);
  }
  const d = String(data.description || '');
  if (d && (d.length < 70 || d.length > 160)) warn(`description is ${d.length} characters; aim for 120 to 160`);
  const words = content.split(/\s+/).filter(Boolean).length;
  if (isPublished && words < 700) warn(`only about ${words} words; thin for a medical topic`);
  const key = seoTitle.toLowerCase();
  if (titles.has(key)) warn(`same title as ${titles.get(key)}`);
  titles.set(key, where);

  if (isPublished && reviewedAt) live += 1;
  else drafts += 1;
}

if (warnings.length) {
  console.log(`\n${YEL}Article warnings (${warnings.length}):${OFF}`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length) {
  console.error(`\n${RED}BUILD BLOCKED: articles${OFF}`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error('');
  process.exit(1);
}
console.log(`\n${GRN}Article check passed.${OFF} ${live} live, ${drafts} draft${drafts === 1 ? '' : 's'} (drafts show on previews only).\n`);
