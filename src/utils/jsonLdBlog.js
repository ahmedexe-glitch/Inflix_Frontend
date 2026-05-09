/**
 * Utilities for auto-generated BlogPosting JSON-LD (Schema.org).
 * Used by root layout to build articleBody and related fields from blog data.
 */

/** Strip HTML tags and decode common entities to plain text for articleBody. */
export function stripHtmlToPlainText(html) {
  if (!html || typeof html !== "string") return "";
  let text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
    .replace(/\s+/g, " ")
    .trim();
  return text;
}

/**
 * Extract author from blog data.
 * Returns either a Person object (if author exists) or Organization object.
 */
export function getAuthorFromBlog(
  blog,
  fallbackOrgName = "",
  fallbackOrgUrl = "",
) {
  if (!blog) {
    return fallbackOrgName
      ? {
          "@type": "Organization",
          name: fallbackOrgName,
          ...(fallbackOrgUrl && { url: fallbackOrgUrl }),
        }
      : null;
  }

  const authorName = (blog.author || "").trim();
  if (authorName) {
    return {
      "@type": "Person",
      name: authorName,
    };
  }

  return fallbackOrgName
    ? {
        "@type": "Organization",
        name: fallbackOrgName,
        ...(fallbackOrgUrl && { url: fallbackOrgUrl }),
      }
    : null;
}

/**
 * Build full plain-text article body from a blog document (body + blocks).
 * Used for Schema.org BlogPosting.articleBody.
 */
export function getArticleBodyFromBlog(blog) {
  if (!blog) return "";
  const parts = [];
  if (Array.isArray(blog.blocks) && blog.blocks.length > 0) {
    for (const block of blog.blocks) {
      if (block?.type === "text" && block.body) {
        parts.push(stripHtmlToPlainText(block.body));
      }
    }
  }
  if (parts.length === 0 && blog.body) {
    parts.push(stripHtmlToPlainText(blog.body));
  }
  return parts.join("\n\n").trim() || "";
}
