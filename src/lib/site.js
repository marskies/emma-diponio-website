// ---------------------------------------------------------------------------
// SITE CONFIG - single source of truth
//
// Anything Emma has to supply lives here and nowhere else.
// Items marked NEEDS_EMMA are placeholders. The build prints a warning for each
// one that is still unset (see scripts/check-config.mjs).
// ---------------------------------------------------------------------------

export const SITE = {
  url: 'https://emmadiponiomd.com',
  name: 'Dr. Emma DiPonio, MD',
  shortName: 'Dr. Emma DiPonio',
};

// --- CONTACT ---------------------------------------------------------------
// URGENT: the live site currently mails emmad@lifespan-edge.com, which is a
// former-employer address. Every inquiry since she left has gone there.
export const CONTACT = {
  // Emma's own address, chosen by her Sep 2026. Replaced the former-employer
  // mailbox (emmad@lifespan-edge.com) that the pre-migration site used.
  email: 'longevityimager@gmail.com',
  // Where contact CTAs point until `email` is set. LinkedIn is a channel Emma
  // controls and monitors today, so a visitor who clicks always lands
  // somewhere real. Never fall back to an on-page anchor: that renders a
  // primary CTA that does nothing.
  fallbackUrl: 'https://www.linkedin.com/in/dr-emma-diponio-md-24b5778a/',
  linkedin: 'https://www.linkedin.com/in/dr-emma-diponio-md-24b5778a/',
  instagram: 'https://www.instagram.com/emmadiponio.md/',
  youtube: 'NEEDS_EMMA:youtube-channel-url',
};

// --- THE PAID OFFER --------------------------------------------------------
// Blocked on: executed BAA, Emma's price, Emma's licensure copy.
export const REVIEW_OFFER = {
  live: false, // flip to true only after the BAA is executed and verified
  name: 'Second Opinion Imaging Review',
  price: 'NEEDS_EMMA:price',
  currency: 'USD',
  turnaround: 'NEEDS_EMMA:turnaround',
  // Emma writes this verbatim. Do not draft it, do not paraphrase it.
  licensureNotice: 'NEEDS_EMMA:licensure-notice',
  licensedStates: [], // e.g. ['MI', 'FL'] - drives the self-qualifying list
  whatsIncluded: [],  // NEEDS_EMMA
  whatsNotIncluded: [], // NEEDS_EMMA
  checkoutUrl: 'NEEDS_EMMA:checkout-or-booking-url',
};

// --- HIPAA INTAKE ----------------------------------------------------------
// ARCHITECTURE RULE: this must be a hosted/iframed form on the vendor's own
// domain. PHI must never transit a route on this site. The moment a custom
// React form POSTs to an API route here, Vercel enters the PHI perimeter and
// needs its own BAA. Keep the boundary at the iframe.
export const INTAKE = {
  vendor: 'jotform',
  baaExecuted: false, // set true only when Emma has the countersigned BAA in hand
  baaExecutedDate: null,
  baaHolder: 'Dr. Emma DiPonio', // account owner + BAA signatory, not Sky & Mar
  secureUploadUrl: 'NEEDS_EMMA:hipaa-form-url',
  // Non-PHI inquiry form. Safe to build now, no BAA required.
  inquiryFormUrl: 'NEEDS_EMMA:inquiry-form-url',
};

// --- CONTENT PILLARS -------------------------------------------------------
// Drives /watch filters, /go/* redirects, and UTM campaign values.
export const PILLARS = [
  {
    slug: 'verdict',
    name: 'The Verdict',
    blurb: 'Where the evidence actually lands on a popular longevity claim.',
    seoTitle: 'The Verdict: What the Evidence Says About Longevity Claims',
    intro: 'Popular longevity claims, from supplements to full-body scans, checked against the published research: what holds up, what does not, and what is still unknown.',
  },
  {
    slug: 'decoded',
    name: 'Decoded',
    blurb: 'Plain-language explanations of what a scan, a marker, or a study means.',
    seoTitle: 'Decoded: Scans, Lab Markers and Studies Explained',
    intro: 'Plain-language explanations of the tests and numbers people are handed, what they measure, what the ranges mean, and what they cannot tell you.',
  },
  {
    slug: 'scans',
    name: 'What Your Scan Knows',
    blurb: 'The findings hiding in imaging most people never have explained to them.',
    seoTitle: 'What Your Scan Knows: Imaging Findings Explained',
    intro: 'The findings that show up on CT, MRI and ultrasound reports, often by accident, explained by a radiologist: what they are, how common they are, and when they matter.',
  },
  {
    slug: 'cases',
    name: 'Case Files',
    blurb: 'De-identified teaching cases and what changed the read.',
    seoTitle: 'Case Files: Radiology Teaching Cases',
    intro: 'De-identified teaching cases that show how a radiologist reads an image, and what changed the read.',
  },
];

// --- ARTICLES (the blog) ---------------------------------------------------
// Who stands behind the articles. Shown under every article and in its
// structured data, so it has to be exactly true.
//
// EMMA-REVIEW: the bio says "board-certified diagnostic radiologist" because
// the American Board of Radiology is her ABMS board. The homepage's "triple
// board-certified" counts A4M and the ARDMS RPVI credential as boards; many
// state medical boards only allow "board certified" for ABMS/AOA boards.
// Do not copy "triple" into article pages until Emma confirms it is allowed.
export const EDITORIAL = {
  blogName: 'Articles',
  blogTagline: 'Imaging and longevity medicine, explained by a radiologist.',
  blogLede:
    'What a scan, a marker or a study actually means, where the evidence lands on popular longevity claims, and the findings most people never have explained to them. Every article is written from published research and medically reviewed by Dr. Emma DiPonio, MD.',
  reviewer: {
    name: 'Dr. Emma DiPonio, MD',
    url: '/#about',
    jobTitle: 'Diagnostic Radiologist',
  },
  authorBio:
    'Dr. Emma DiPonio, MD is a board-certified diagnostic radiologist (American Board of Radiology) and longevity medicine physician. She trained at the University of Michigan Medical School and reads CT, MRI and ultrasound, with a focus on preventive imaging and venous and lymphatic disease.',
};

// --- TRACKED LINKS ---------------------------------------------------------
// /go/<pillar> appends UTMs and redirects. Destinations are whitelisted here:
// an unlisted target is rejected, so /go/* can never become an open redirect.
export const GO_DESTINATIONS = {
  start: '/start',
  clinics: '/for-clinics',
  watch: '/watch',
  home: '/',
};
export const GO_DEFAULT_DESTINATION = 'start';

// --- ANALYTICS -------------------------------------------------------------
// Plausible: cookieless, no PII, so it stays clear of the PHI question.
// Hard rule: never load it on a page that embeds the secure upload form.
export const ANALYTICS = {
  provider: 'plausible',
  domain: 'emmadiponiomd.com',
  events: {
    emailSignup: 'Email Signup',
    reviewClick: 'Review Click',
    clinicInquiry: 'Clinic Inquiry',
  },
};

// --- EMAIL (Beehiiv) -------------------------------------------------------
export const EMAIL = {
  provider: 'beehiiv',
  embedUrl: 'NEEDS_EMMA:beehiiv-embed-url',
  publicationName: 'NEEDS_EMMA:newsletter-name',
};

// --- COMPLIANCE COPY -------------------------------------------------------
// Scoped deliberately. The education disclaimer belongs on content pages only.
// Putting "no doctor-patient relationship" on a page selling a paid clinical
// review would misrepresent the service being sold.
export const DISCLAIMERS = {
  content:
    'This content is for general education only. It is not medical advice, ' +
    'it is not a diagnosis, and viewing it does not create a doctor-patient ' +
    'relationship. Always consult your own physician about your care.',
  reviewScope:
    'A second opinion imaging review is a professional service rendered by a ' +
    'licensed physician. It does not replace care from your treating physician ' +
    'and it is not emergency care.',
};

// Resolve the contact CTA once, here, rather than in each page.
// Returns { href, label, external } so callers cannot drift.
const MAIL_SUBJECTS = {
  general: 'Website inquiry',
  clinic: 'Clinic inquiry - imaging consulting',
};

export function contactCta({ context = 'general' } = {}) {
  if (!needsEmma(CONTACT.email)) {
    const subject = MAIL_SUBJECTS[context] || MAIL_SUBJECTS.general;
    return {
      href: `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}`,
      label: context === 'clinic' ? 'Start a conversation' : 'Email Dr. DiPonio',
      external: false,
    };
  }
  return {
    href: CONTACT.fallbackUrl,
    label: context === 'clinic' ? 'Start a conversation on LinkedIn' : 'Message on LinkedIn',
    external: true,
  };
}

export const NEEDS_EMMA_PREFIX = 'NEEDS_EMMA:';
export const needsEmma = (v) =>
  typeof v === 'string' && v.startsWith(NEEDS_EMMA_PREFIX);
