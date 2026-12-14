import { SITE, CONTACT, REVIEW_OFFER, EDITORIAL, needsEmma } from './site';

const clean = (obj) => {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === null || v === undefined) continue;
    if (typeof v === 'string' && (v === '' || needsEmma(v))) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
};

// Physician schema.
//
// worksFor / jobTitle removed: she is independent. addressLocality and
// areaServed removed: she practices remotely and areaServed should reflect
// licensure, which only Emma can state. Wrong structured data is worse than
// absent structured data, because Google treats it as a claim.
export function physicianSchema() {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: SITE.name,
    url: `${SITE.url}/`,
    image: `${SITE.url}/emma-headshot.jpg`,
    medicalSpecialty: ['Radiology', 'Diagnostic Radiology', 'PreventiveMedicine'],
    knowsAbout: [
      'Longevity Medicine',
      'Diagnostic Imaging',
      'Second Opinion Imaging Review',
      'Venous and Lymphatic Medicine',
      'Preventive Imaging',
    ],
    availableService: REVIEW_OFFER.live
      ? clean({
          '@type': 'MedicalProcedure',
          name: REVIEW_OFFER.name,
          url: `${SITE.url}/start`,
        })
      : null,
    sameAs: [CONTACT.linkedin, CONTACT.instagram, CONTACT.youtube].filter(
      (u) => u && !needsEmma(u)
    ),
    description:
      'Triple board-certified diagnostic radiologist and longevity medicine physician offering independent second opinion imaging review and consulting to clinics.',
  });
}

export function videoObjectSchema(article) {
  return clean({
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: article.videoTitle || article.title,
    description: article.description,
    thumbnailUrl: article.youtubeId
      ? [`https://i.ytimg.com/vi/${article.youtubeId}/maxresdefault.jpg`]
      : null,
    uploadDate: article.publishedAt,
    duration: article.duration || null,
    embedUrl: article.youtubeId
      ? `https://www.youtube-nocookie.com/embed/${article.youtubeId}`
      : null,
    contentUrl: article.youtubeId
      ? `https://www.youtube.com/watch?v=${article.youtubeId}`
      : null,
    publisher: { '@type': 'Person', name: SITE.name, url: `${SITE.url}/` },
  });
}

export function faqPageSchema(faqs = []) {
  if (!faqs.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

// --- ARTICLES ---------------------------------------------------------------
// One @graph per article page: the page (MedicalWebPage, which carries the
// medical review), the article itself (BlogPosting), the breadcrumb trail, and
// Emma as a Person/Physician entity that both point to. Google reads the
// BlogPosting for article results; the review date and reviewer back up the
// page's expertise signals.

const abs = (p) => (p && p.startsWith('http') ? p : `${SITE.url}${p || ''}`);

export function emmaPerson() {
  return clean({
    '@type': ['Person', 'Physician'],
    '@id': `${SITE.url}/#emma`,
    name: SITE.name,
    url: `${SITE.url}/`,
    image: `${SITE.url}/emma-headshot.jpg`,
    jobTitle: EDITORIAL.reviewer.jobTitle,
    medicalSpecialty: ['Radiology', 'Diagnostic Radiology'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Michigan Medical School' },
    sameAs: [CONTACT.linkedin, CONTACT.instagram, CONTACT.youtube].filter(
      (u) => u && !needsEmma(u)
    ),
  });
}

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(items[items.length - 1].href)}#breadcrumb`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.href),
    })),
  };
}

export function articleGraph(article, { pillarName, crumbs, imageUrl }) {
  const url = `${SITE.url}/articles/${article.slug}`;
  const modified = article.updatedAt || article.reviewedAt || article.publishedAt;
  const citations = (article.sources || []).map((s) =>
    clean({
      '@type': 'CreativeWork',
      name: s.title,
      url: s.url,
      author: s.authors,
      publisher: s.publisher,
      datePublished: s.year ? String(s.year) : null,
    })
  );

  const page = clean({
    '@type': 'MedicalWebPage',
    '@id': `${url}#webpage`,
    url,
    name: article.seoTitle || article.title,
    description: article.description,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'WebSite', '@id': `${SITE.url}/#website`, name: SITE.name, url: `${SITE.url}/` },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    primaryImageOfPage: imageUrl ? { '@type': 'ImageObject', url: imageUrl } : null,
    lastReviewed: article.reviewedAt,
    reviewedBy: article.reviewedAt ? { '@id': `${SITE.url}/#emma` } : null,
    audience: { '@type': 'PeopleAudience', audienceType: 'Patients and the general public' },
    mainEntity: { '@id': `${url}#article` },
  });

  const posting = clean({
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: article.title.slice(0, 110),
    description: article.description,
    url,
    mainEntityOfPage: { '@id': `${url}#webpage` },
    image: imageUrl ? [imageUrl] : null,
    datePublished: article.publishedAt,
    dateModified: modified,
    author: { '@id': `${SITE.url}/#emma` },
    publisher: { '@id': `${SITE.url}/#emma` },
    articleSection: pillarName,
    keywords: article.keywords.length ? article.keywords.join(', ') : null,
    wordCount: article.words,
    inLanguage: 'en-US',
    isAccessibleForFree: true,
    citation: citations.length ? citations : null,
  });

  const graph = [page, posting, breadcrumbSchema(crumbs), emmaPerson()];
  if (article.youtubeId) graph.push(videoObjectSchema(article));
  const faq = faqPageSchema(article.faqs);
  if (faq) {
    const { '@context': _ctx, ...rest } = faq;
    graph.push({ ...rest, '@id': `${url}#faq` });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Blog index and series pages: a CollectionPage listing its articles. */
export function collectionGraph({ path, name, description, articles, crumbs }) {
  const url = abs(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      clean({
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: 'en-US',
        isPartOf: { '@type': 'WebSite', '@id': `${SITE.url}/#website`, name: SITE.name, url: `${SITE.url}/` },
        breadcrumb: { '@id': `${url}#breadcrumb` },
        author: { '@id': `${SITE.url}/#emma` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: articles.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE.url}/articles/${a.slug}`,
            name: a.title,
          })),
        },
      }),
      breadcrumbSchema(crumbs),
      emmaPerson(),
    ],
  };
}

export function JsonLd({ data }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      // Escape "<" so a title can never close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
