/**
 * Build a Cloudinary URL with optimizations for LCP (hero/banners).
 * Inserts f_auto (WebP/AVIF), q_auto, w_<width>, c_fill.
 * Use for hero images with Next/Image and a responsive `sizes` prop so mobile gets a smaller
 * image (e.g. sizes="(max-width: 768px) 100vw, 1200px").
 * @param {string} url - Full Cloudinary URL or any URL
 * @param {{ width?: number, crop?: string }} [opts] - width (default 1600), crop (default 'fill')
 * @returns {string} - Same URL if not Cloudinary; otherwise URL with transformations
 */
export function getCloudinaryOptimizedUrl(url, opts = {}) {
  if (!url || typeof url !== "string") return url;
  const width = opts.width ?? 1600;
  const crop = opts.crop ?? "fill";
  const transforms = `f_auto,q_auto,w_${width},c_${crop}`;
  if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return url;
  }
  return url.replace("/image/upload/", `/image/upload/${transforms}/`);
}
