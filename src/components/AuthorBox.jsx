import Link from 'next/link';
import { P, F } from '@/lib/brand';
import { EDITORIAL } from '@/lib/site';
import { formatDate } from '@/components/ArticleCard';

// Who stands behind the article, and how it was made. Shown on every article:
// it is the reader-facing half of the expertise signal (the structured data is
// the other half), so it has to say plainly what Emma did.
export default function AuthorBox({ reviewedAt }) {
  return (
    <section aria-label="About the reviewer" className="author-box">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/emma-headshot.jpg" alt="Dr. Emma DiPonio, MD" width="72" height="72" loading="lazy" decoding="async" />
      <div>
        <p className="author-box__eyebrow">
          {reviewedAt ? `Medically reviewed ${formatDate(reviewedAt)}` : 'Awaiting medical review'}
        </p>
        <p style={{ fontFamily: F.d, fontSize: '18px', color: P.navy, margin: '0 0 6px' }}>
          <Link href={EDITORIAL.reviewer.url} style={{ color: 'inherit', textDecoration: 'none' }}>
            {EDITORIAL.reviewer.name}
          </Link>
        </p>
        <p className="small" style={{ color: P.mid, margin: '0 0 8px' }}>{EDITORIAL.authorBio}</p>
        <p className="small" style={{ color: P.light, margin: 0 }}>
          How this article was made: drafted from the published research listed in Sources, then reviewed,
          corrected and approved by Dr. DiPonio before publishing.
        </p>
      </div>
    </section>
  );
}
