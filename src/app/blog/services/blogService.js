/**
 * Blog page API service – read-only for user side.
 * Used by app/blog/page.js, app/[slug]/page.js. Category page uses app/category/services/categoryService.
 * Cached for JSON-LD and content performance.
 */
import { cache } from "react";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/** Revalidate blog data (content + JSON-LD) every 2 sec. */
const BLOG_REVALIDATE_SECONDS = 2;

export const getBlogs = async () => {
  try {
    const response = await fetch(`${BASE_URL}/blogs`, { next: { revalidate: BLOG_REVALIDATE_SECONDS } });
    const json = await response.json();
    return json?.data ?? [];
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
};

export const getBlogCategories = async () => {
  try {
    const response = await fetch(`${BASE_URL}/blogs/categories`, { next: { revalidate: BLOG_REVALIDATE_SECONDS } });
    const json = await response.json();
    return json?.data ?? [];
  } catch (error) {
    console.error("Error fetching blog categories:", error);
    return [];
  }
};

/** Never throws – returns null if backend is unreachable or slug not found. */
export const getBlogBySlug = async (slug) => {
  if (!slug || typeof slug !== "string") return null;
  try {
    const response = await fetch(`${BASE_URL}/blogs/slug/${encodeURIComponent(slug)}`, {
      next: { revalidate: 2 },
    }).catch((err) => {
      console.error("Blog fetch failed (is backend running at", BASE_URL, "?):", err?.message ?? err);
      return null;
    });
    if (!response?.ok) return null;
    const json = await response.json().catch(() => ({}));
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching blog by slug:", error?.message ?? error);
    return null;
  }
};
