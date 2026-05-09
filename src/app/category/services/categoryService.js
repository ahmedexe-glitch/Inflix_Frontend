/**
 * Category page API service – blogs for a category (user side).
 * Used by app/category/[category]/page.js only.
 */
import { getBlogs } from "@/app/blog/services/blogService";

/**
 * Fetch blogs filtered by category name.
 * @param {string} categoryName - Decoded category slug/name
 * @returns {Promise<Array>} Blogs in this category
 */
export const getBlogsForCategory = async (categoryName) => {
  const data = await getBlogs();
  const all = Array.isArray(data) ? data : [];
  if (!categoryName || !categoryName.trim()) return all;
  const normalized = categoryName.trim().toLowerCase();
  return all.filter((b) => {
    const cats = Array.isArray(b.categories) && b.categories.length > 0
      ? b.categories
      : b.category
        ? [b.category]
        : [];
    return cats.some((c) => c && String(c).trim().toLowerCase() === normalized);
  });
};
