// Cleans imported WordPress HTML before rendering. Content comes from the
// club's own CMS, so this removes embeds, scripts and builder markup rather
// than defending against arbitrary input.
export function cleanLegacyHtml(html: string): string {
  return html
    // Page-builder shortcodes left as text ([vc_row], [/vc_column_text], [caption id=…], …): drop the tags, keep their content.
    .replace(/\[\/?(?:vc_|et_pb_|fusion_|cs_|caption|gallery)[^\]]*\]/gi, "")
    // The old site served uploads from /wp-content/, not /wp/wp-content/ (404).
    .replace(/(leonesponcebsn\.com)\/wp\/wp-content\//gi, "$1/wp-content/")
    .replace(/<(script|style|iframe|noscript|form|object|embed)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<(iframe|embed|input|link|meta)\b[^>]*\/?>/gi, "")
    .replace(/\s(on\w+|style|srcset|sizes)\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/href\s*=\s*(["'])\s*javascript:[^"']*\1/gi, 'href="#"')
    .replace(/<a\b(?![^>]*\btarget=)([^>]*href=["']https?:\/\/(?!leonesponcebsn\.com)[^>]*)>/gi, '<a$1 target="_blank" rel="noopener">')
    // Google Docs / Gmail leftovers: copy-paste ids (repeated, so they clash) and empty bookmark anchors.
    .replace(/\sid\s*=\s*(["'])(?:docs-internal-guid|m_)[^"']*\1/gi, "")
    .replace(/<a\b(?![^>]*\bhref=)[^>]*>\s*<\/a>/gi, "")
    .replace(/<p>(\s|&nbsp;)*<\/p>/gi, "");
}
