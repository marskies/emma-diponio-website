# emmadiponiomd.com

Next.js 14 (App Router) on Vercel. Built by Sky & Mar Studio LLC.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # runs the config gate first
```

## Routes

| Route | What it is | Status |
| --- | --- | --- |
| `/` | Homepage | Live |
| `/for-clinics` | B2B imaging consulting | Live |
| `/articles` | Blog home: newest first, links to each series | Live when the first article is |
| `/articles/series/[series]` | One hub page per series that has articles | Live |
| `/articles/[slug]` | One article (from `content/articles/<slug>.md`) | Live |
| `/articles/feed.xml` | RSS feed of live articles | Live |
| `/watch` | Video hub. Hidden from the nav until an article has a `youtubeId` | Awaiting videos |
| `/start` | Paid second-opinion review | **Gated**, noindex |
| `/secure-upload` | HIPAA intake boundary | **Gated**, noindex |
| `/go/[pillar]` | Tracked redirect | Live — see `docs/TRACKED-LINKS.md` |

## Articles

How to write and publish one: `content/README.md`.

- One Markdown file per article in `content/articles/`. The file name is the URL.
- **Nothing goes live without Emma's review.** `npm run build` fails if an article is
  `status: published` without `reviewedAt`, has no sources, cites a source that
  does not exist, or is a Case Files article without `deidentified: true`
  (`scripts/check-articles.mjs`).
- Drafts appear on Vercel **preview** deployments (red "Draft" banner, noindex) so
  Emma can review them in place. They never appear in production, the sitemap
  or the feed.
- Every article gets a cover drawn from its series and a share image made at
  build time from its title (`src/lib/ogImage.jsx`, fonts in `assets/fonts`,
  SIL Open Font License). No photo needed.
- Each article page carries a MedicalWebPage + BlogPosting + BreadcrumbList +
  FAQPage graph with Emma as author and reviewer (`src/lib/schema.jsx`).

## Everything Emma has to supply

All of it lives in `src/lib/site.js`, marked `NEEDS_EMMA:`. Nothing is
hardcoded anywhere else. `npm run build` prints what is still outstanding.

## The two gates

`npm run build` fails, deliberately, if either is violated:

1. `REVIEW_OFFER.live` cannot be `true` while `INTAKE.baaExecuted` is `false`.
2. `REVIEW_OFFER.live` cannot be `true` without a price and the licensure notice.

## PHI boundary — read before changing the intake

Patient information must never touch a route on this site.

- The upload is an **iframe to the vendor's own domain**. The browser posts
  directly to them. Vercel is therefore not a business associate and needs no
  BAA of its own.
- Replacing that iframe with a React form that POSTs to an API route here
  changes that in one commit. Do not.
- `/secure-upload` loads **no analytics**. The exclusion is in
  `src/components/Analytics.jsx`, not in the page, so it cannot be forgotten.
- No patient data in URLs, ever. `/go/*` sanitizes its one free-text parameter.
- The email list is a **newsletter**, not a review waitlist. Beehiiv does not
  sign a BAA, so the list must never be framed as an intent to obtain care.

## Disclaimers are scoped on purpose

`<Disclaimer />` — "educational, not medical advice, no doctor-patient
relationship" — goes on content pages only: `/watch`, `/articles/*`.

`<ServiceScopeNote />` goes on `/start`. A paid review by a licensed physician
*is* clinical work. Telling a paying patient no doctor-patient relationship
exists would misdescribe what they bought.

## Constraints that are not negotiable

- Emma's brand identity only (`src/lib/brand.js`). Not Sky & Mar's, not a
  former employer's.
- No testimonials, reviews, or patient images anywhere. Territory medical board
  advertising rules.
- Case Files content must be de-identified to Safe Harbor before it enters
  `src/lib/articles.js`. That file is public in this repo.

## Not built, on purpose

Members area, paid product checkout, community features. Month 6+.
