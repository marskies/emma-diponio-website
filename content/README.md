# Articles

One Markdown file per article in `content/articles/`. The file name is the URL:

`content/articles/what-a-coronary-calcium-score-tells-you.md` → `emmadiponiomd.com/articles/what-a-coronary-calcium-score-tells-you`

Pick the file name like a search: the words someone would type, lowercase, joined by hyphens. Don't rename a file after it's live (the URL would change).

## How an article goes live

1. **Draft.** Add the file with `status: draft`. Push to a branch. The Vercel preview shows it with a red "Draft" banner; the live site never does.
2. **Review.** Dr. DiPonio reads it on the preview and sends corrections.
3. **Publish.** Set `status: published`, `reviewedAt` (the day she approved it) and `publishedAt`, then merge.

`npm run build` refuses to publish an article without `reviewedAt`, without sources, with a citation that points at no source, or (for Case Files) without `deidentified: true`.

## The top of each file

```yaml
---
title: What a Coronary Calcium Score Actually Tells You   # the H1
seoTitle: Coronary Calcium Score Explained                 # optional shorter <title>; Google shows about 60 characters including " | Dr. Emma DiPonio, MD"
description: >-                                            # 120 to 160 characters; Google's snippet and the share text
  What a coronary calcium score measures, what 0, 1 to 99 and 100+ mean for statin decisions, and what the test cannot see.
series: decoded            # verdict | decoded | scans | cases
status: draft              # draft | published
publishedAt: 2026-12-21    # the day it goes live
updatedAt:                 # set when the content changes later
reviewedAt:                # the day Dr. DiPonio approved it. Required to publish.
keywords:                  # main search phrase first
  - coronary calcium score
  - CAC score
image:                     # optional photo, e.g. /articles/calcium-score.jpg (put the file in /public/articles/)
imageAlt:                  # required if image is set
imageCredit:               # e.g. "Photo: Unsplash / Name" for stock photos
youtubeId:                 # optional, once a video exists
deidentified:              # Case Files only: true once checked against Safe Harbor
faqs:
  - q: Is a calcium score the same as a stress test?
    a: No. ...
sources:
  - authors: Detrano R, Guerci AD, Carr JJ, et al
    title: Coronary calcium as a predictor of coronary events in four racial or ethnic groups
    publisher: N Engl J Med
    year: 2008
    detail: 358(13):1336-1345
    url: https://doi.org/10.1056/NEJMoa072100
---
```

## Writing the body

Plain Markdown.

- `## Heading` for sections. Three or more `##` headings make an "In this article" list appear at the top. Write headings as the questions people search ("What does a score of 0 mean?").
- `[^1]` after a sentence cites source 1 from the list above (a small number that links to it).
- `> text` makes the gold callout box. Use it for the one-sentence answer near the top.
- Tables, bold, lists and links work as usual. Links to other sites open in a new tab.

## Covers and photos

Every article gets a cover drawn from its series and a share image (for Facebook, LinkedIn and texts) made automatically from its title. No photo is needed.

If you add a photo:

- no patients, no real scans and no AI images of anatomy or imaging
- stock photos (Unsplash or Pexels) or AI images are fine for lifestyle subjects such as sleep, food or exercise
- always write `imageAlt`, and `imageCredit` for stock

## Medical content rules

- Every factual claim traces to a source in the list. Prefer guidelines, systematic reviews and large studies; link to the DOI or the journal page.
- No treatment promises, and no product or supplement claims.
- Case Files: Safe Harbor de-identification before the file is added. This repo is public.
