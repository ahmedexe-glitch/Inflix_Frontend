import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

/** Inline SVG used when a blog has no image; avoids requesting a missing file. */
const FALLBACK_BLOG_IMAGE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect fill='%23e5e7eb' width='400' height='200'/%3E%3Ctext fill='%239ca3af' font-family='sans-serif' font-size='18' x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'%3ENo image%3C/text%3E%3C/svg%3E";

export function getBlogCardImage(blog, fallback = FALLBACK_BLOG_IMAGE_SVG) {
  if (blog?.image) return getCloudinaryOptimizedUrl(blog.image, { width: 600 });
  if (blog?.imageUrl) return getCloudinaryOptimizedUrl(blog.imageUrl, { width: 600 });

  const legacyBlock =
    Array.isArray(blog?.blocks) &&
    blog.blocks.find((b) => b?.type === "image" && b?.image);
  if (legacyBlock?.image) return getCloudinaryOptimizedUrl(legacyBlock.image, { width: 600 });

  if (Array.isArray(blog?.contentRows)) {
    for (const row of blog.contentRows) {
      const cols = Array.isArray(row?.columns) ? row.columns : [];
      for (const col of cols) {
        const blocks = Array.isArray(col?.blocks) ? col.blocks : [];
        const imgBlock = blocks.find((b) => b?.type === "image" && b?.image);
        if (imgBlock?.image) return getCloudinaryOptimizedUrl(imgBlock.image, { width: 600 });
      }
    }
  }

  return fallback;
}
