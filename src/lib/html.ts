import sanitizeHtml from "sanitize-html";

/**
 * Allowlist for stored article HTML (imported WordPress posts, the history page).
 * Anything not listed is dropped: scripts, iframes, event handlers, javascript: links, styles.
 * Based on what the imported content actually uses.
 */
const ARTICLE: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "span", "div", "section", "article", "strong", "b", "em", "i", "u", "s", "sub", "sup",
    "a", "img", "figure", "figcaption", "ul", "ol", "li", "blockquote", "hr",
    "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tr", "th", "td", "caption",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "width", "height", "loading", "decoding"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
    "*": ["lang", "dir"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  // A link that opens a new tab never gets access back to this page.
  transformTags: {
    a: (tagName, attribs) =>
      attribs.target === "_blank" ? { tagName, attribs: { ...attribs, rel: "noopener noreferrer" } } : { tagName, attribs },
  },
};

/** Cleans stored article HTML before rendering it. Safe for any input, not only the club's own. */
export function cleanLegacyHtml(html: string): string {
  const repaired = html
    // Page-builder shortcodes left as text ([vc_row], [/vc_column_text], [caption id=…], …): drop the tags, keep their content.
    .replace(/\[\/?(?:vc_|et_pb_|fusion_|cs_|caption|gallery)[^\]]*\]/gi, "")
    // The old site served uploads from /wp-content/, not /wp/wp-content/ (404).
    .replace(/(leonesponcebsn\.com)\/wp\/wp-content\//gi, "$1/wp-content/");

  // After the sanitizer the markup is plain and well-formed; these steps only remove things or add fixed attributes.
  return sanitizeHtml(repaired, ARTICLE)
    .replace(/<a\b(?![^>]*\btarget=)([^>]*href="https?:\/\/(?!leonesponcebsn\.com)[^>]*)>/gi, '<a$1 target="_blank" rel="noopener noreferrer">')
    // Empty bookmark anchors (pasted from Google Docs / Gmail) and empty paragraphs.
    .replace(/<a\b(?![^>]*\bhref=)[^>]*>\s*<\/a>/gi, "")
    .replace(/<p>(\s|&nbsp;)*<\/p>/gi, "");
}

/** Allowlist for third-party product descriptions (Printify): basic text formatting only. */
const PRODUCT: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "span", "strong", "b", "em", "i", "u", "ul", "ol", "li", "h3", "h4"],
  allowedAttributes: {},
};

export function cleanProductHtml(html: string): string {
  return sanitizeHtml(html, PRODUCT);
}
