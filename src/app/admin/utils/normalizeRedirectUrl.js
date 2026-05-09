/**
 * Normalizes a redirect/link URL so admins don't need to type a leading "/" for internal paths.
 * - Empty or whitespace → ""
 * - Already starts with http://, https://, or / → unchanged
 * - Otherwise → "/" + trimmed value (internal path)
 */
export function normalizeRedirectUrl(value) {
  if (value == null) return "";
  const str = typeof value === "string" ? value : String(value);
  const trimmed = str.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }
  return "/" + trimmed;
}
