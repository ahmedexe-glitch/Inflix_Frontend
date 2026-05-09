/**
 * Footer API service – user side (read only).
 * Used by Footer.jsx, [slug]/page.js, and app/other-useful-links pages and components.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getFooter = async () => {
  try {
    const response = await fetch(`${BASE_URL}/footer`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch footer data");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching footer:", error);
    throw error;
  }
};

/**
 * Uncached footer fetch – use for other-useful-links [slug] so alt/width/height render after save.
 * @param {Object} [opts] - Options
 * @param {boolean} [opts.cacheBust] - If true, appends ?_t=timestamp to bypass browser/proxy cache (use in client components).
 */
export const getFooterUncached = async (opts = {}) => {
  try {
    const url = `${BASE_URL}/footer${opts.cacheBust ? `?_t=${Date.now()}` : ""}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch footer data");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching footer:", error);
    throw error;
  }
};
