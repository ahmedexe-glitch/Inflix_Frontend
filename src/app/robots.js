/**
 * Dynamic robots.txt served at /robots.txt. Next.js built-in route — always available.
 */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://inflix-website-lvz1.vercel.app").replace(/\/+$/, "");

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/_vercel/", "/login", "/admin/", "/dashboard/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
