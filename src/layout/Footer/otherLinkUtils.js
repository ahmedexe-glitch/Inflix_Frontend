/**
 * Domain-like slug (e.g. google.com) → treat as external URL to avoid broken internal links.
 * Used by Footer and FooterLinkSections.
 */
export function getOtherLinkHref(slug) {
  if (!slug || typeof slug !== "string") return "/";
  const s = String(slug).trim();
  if (!s) return "/";
  if (/^[a-z0-9][a-z0-9.-]*\.(com|co\.uk|org|net|io|co)(\/|$)/i.test(s))
    return s.startsWith("http") ? s : "https://" + s;
  return "/" + s;
}

export function isExternalHref(href) {
  return typeof href === "string" && (href.startsWith("http://") || href.startsWith("https://"));
}

/**
 * Descriptive text for a footer "Other Useful Link". Never returns empty so links stay accessible/SEO-friendly.
 */
export function getOtherLinkLabel(link) {
  const title = link?.title != null ? String(link.title).trim() : "";
  if (title) return title;
  const slug = link?.slug != null ? String(link.slug).trim() : "";
  if (slug) {
    const humanized = decodeURIComponent(slug).replace(/-/g, " ").replace(/\s+/g, " ").trim();
    if (humanized) return humanized;
  }
  return "View page";
}
