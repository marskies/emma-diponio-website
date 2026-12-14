import { Marked } from 'marked';

// ---------------------------------------------------------------------------
// ARTICLE MARKDOWN -> HTML
//
// Runs at build time only (server). Article files are written by us and
// reviewed by Emma, so the HTML is trusted.
//
// What it adds on top of plain Markdown:
//   - every h2/h3 gets a stable id, so the table of contents and search
//     engines' "jump to" links work
//   - [^1] becomes a numbered citation that links to source 1 at the bottom
//   - links to other sites open in a new tab with rel="noopener"
//   - images load lazily
//   - a blockquote becomes the gold callout box
// ---------------------------------------------------------------------------

export const slugify = (text) =>
  String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function renderMarkdown(source, siteUrl) {
  const toc = [];
  const used = new Set();
  const host = new URL(siteUrl).host;

  const uniqueId = (text) => {
    const base = slugify(text) || 'section';
    let id = base;
    let n = 2;
    while (used.has(id)) id = `${base}-${n++}`;
    used.add(id);
    return id;
  };

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading(text, level) {
        const id = uniqueId(text);
        if (level === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
        return `<h${level} id="${id}">${text}</h${level}>\n`;
      },
      link(href, title, text) {
        const t = title ? ` title="${escapeAttr(title)}"` : '';
        let external = false;
        try {
          external = /^https?:/i.test(href) && new URL(href).host !== host;
        } catch {
          external = false;
        }
        const ext = external ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${escapeAttr(href)}"${t}${ext}>${text}</a>`;
      },
      image(href, title, text) {
        const t = title ? ` title="${escapeAttr(title)}"` : '';
        return `<img src="${escapeAttr(href)}" alt="${escapeAttr(text)}"${t} loading="lazy" decoding="async">`;
      },
      blockquote(quote) {
        return `<aside class="callout">${quote}</aside>\n`;
      },
      table(header, body) {
        return `<div class="table-wrap"><table><thead>${header}</thead><tbody>${body}</tbody></table></div>\n`;
      },
    },
  });

  // Citations: [^1] -> superscript link to the numbered source list.
  const withCitations = source.replace(
    /\[\^(\d{1,2})\]/g,
    (_, n) => `<sup class="cite"><a href="#source-${n}" aria-label="Source ${n}">${n}</a></sup>`
  );

  const html = marked.parse(withCitations);
  const words = source
    .replace(/\[\^\d+\]/g, '')
    .replace(/[#>*_`|[\]()-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return { html, toc, words };
}
