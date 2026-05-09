/**
 * Strip empty or whitespace-only block elements from rich HTML to avoid extra spacing.
 * Used when rendering content from admin (e.g. service description, custom sections).
 */
export function stripEmptyBlocks(html) {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/<p><br\s*\/?>\s*<\/p>/gi, "")
    .replace(/<p>&nbsp;<\/p>/gi, "")
    .replace(/<div>\s*<\/div>/gi, "")
    .replace(/<div><br\s*\/?>\s*<\/div>/gi, "")
    .replace(/<div>&nbsp;<\/div>/gi, "")
    .trim();
}
