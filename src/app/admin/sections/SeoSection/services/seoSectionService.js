/**
 * Admin SEO section API – get and update SEO meta.
 * Used by admin SeoMetaSection.jsx only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/**
 * Get SEO meta (default title/description + per-page overrides)
 */
export const getSeoMeta = async () => {
  try {
    const response = await fetch(`${BASE_URL}/seo`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch SEO meta");
    return await response.json();
  } catch (error) {
    console.error("Error fetching SEO meta:", error);
    throw error;
  }
};

/**
 * Update SEO meta
 * @param {Object} payload - { defaultTitle, defaultDescription, pageMeta, dynamicPageMeta }
 */
export const updateSeoMeta = async (payload) => {
  try {
    const response = await fetch(`${BASE_URL}/seo`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || "Failed to update SEO meta");
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating SEO meta:", error);
    throw error;
  }
};
