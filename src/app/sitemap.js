/**
 * Dynamic sitemap served at /sitemap.xml. Next.js built-in route — always available
 * regardless of prebuild. Mirrors scripts/generate-sitemap.js logic.
 */
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://inflix-website-lvz1.vercel.app").replace(/\/+$/, "");
const API_BASE = (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api").replace(/\/+$/, "");

// Only /shop is included; /shop/page/2, /shop/page/3, etc. are intentionally excluded
// so crawlers (e.g. Ahrefs) do not discover or report those noindex pagination URLs.
const STATIC_ROUTES = [
  { path: "/", priority: 1.0 },
  { path: "/about", priority: 0.8 },
  { path: "/digital-services", priority: 0.8 },
  { path: "/shop", priority: 0.8 },
  { path: "/portfolio", priority: 0.8 },
  { path: "/blog", priority: 0.8 },
  { path: "/contact-us", priority: 0.8 },
];

const RESERVED = new Set([
  "about", "blog", "contact-us", "digital-services", "shop", "portfolio",
  "api", "_next", "_vercel", "admin", "dashboard", "login", "robots.txt", "sitemap.xml",
  "cart", "checkout", "category", "product", "other-useful-links",
]);

function isGarbageSlug(slug) {
  if (!slug || typeof slug !== "string") return true;
  const s = String(slug).trim();
  const lower = s.toLowerCase();
  if (!s) return true;
  if (s.includes("?") || s.includes("#")) return true;
  if (s.startsWith("/") || s.endsWith("/")) return true;
  if (lower === "undefined" || lower === "null" || lower === "nan") return true;
  if (lower.includes("original-price-was") || lower.includes("original-price")) return true;
  if (/\d{4}-\d{2}-\d{2}/.test(lower)) return true;
  if (/\d{10,}$/.test(lower)) return true;
  if (s.length > 120) return true;
  if (/^[a-z0-9][a-z0-9.-]*\.(com|co\.uk|org|net|io|co)(\/|$)/i.test(lower)) return true;
  return false;
}

function isReservedSlug(slug) {
  return RESERVED.has(String(slug || "").trim().toLowerCase());
}

async function fetchJson(url) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function sitemap() {
  const seen = new Set();
  const entries = [];

  function push(url, lastmod, priority = 0.8) {
    const fullUrl = url.startsWith("http") ? url : `${SITE_URL}${url.startsWith("/") ? url : `/${url}`}`;
    if (seen.has(fullUrl)) return;
    seen.add(fullUrl);
    entries.push({
      url: fullUrl,
      lastModified: lastmod ? new Date(lastmod) : undefined,
      changeFrequency: "weekly",
      priority,
    });
  }

  for (const r of STATIC_ROUTES) {
    push(r.path, null, r.priority);
  }

  const [servicesRes, blogsRes, categoriesRes, footerRes] =
    await Promise.all([
      fetchJson(`${API_BASE}/services`),
      fetchJson(`${API_BASE}/blogs`),
      fetchJson(`${API_BASE}/blogs/categories`),
      fetchJson(`${API_BASE}/footer`),
    ]);

  // Products (API caps limit at 50; paginate to fetch all)
  const PRODUCTS_LIMIT = 50;
  let allProducts = [];
  let productsPage = 1;
  let productsPagination = {};
  while (true) {
    const productsRes = await fetchJson(`${API_BASE}/products?page=${productsPage}&limit=${PRODUCTS_LIMIT}`);
    const chunk = Array.isArray(productsRes?.data) ? productsRes.data : [];
    allProducts = allProducts.concat(chunk);
    productsPagination = productsRes?.pagination ?? {};
    if (chunk.length < PRODUCTS_LIMIT || productsPage >= (productsPagination.totalPages ?? 1)) break;
    productsPage++;
  }

  const services = Array.isArray(servicesRes) ? servicesRes : servicesRes?.data ?? [];
  for (const s of services) {
    if (!s?.slug || isGarbageSlug(s.slug)) continue;
    push(`/digital-services/${s.slug}`, s.updatedAt || s.updated_at, 0.64);
  }

  const blogs = blogsRes?.data ?? [];
  for (const b of blogs) {
    if (!b?.slug || isGarbageSlug(b.slug) || isReservedSlug(b.slug)) continue;
    push(`/${b.slug}`, b.updatedAt || b.updated_at, 0.64);
  }

  const categories = categoriesRes?.data ?? [];
  for (const c of categories) {
    const raw = typeof c === "string" ? c : c?.name ?? c?.slug ?? "";
    const trimmed = String(raw).trim();
    if (!trimmed) continue;
    push(`/category/${encodeURIComponent(trimmed.toLowerCase())}`, null, 0.51);
  }

  const otherLinks = footerRes?.data?.[0]?.otherLinks ?? [];
  for (const link of otherLinks) {
    const slug = link?.slug;
    if (!slug || isGarbageSlug(slug) || isReservedSlug(slug)) continue;
    push(`/${slug}`, link?.updatedAt, 0.51);
  }

  // Product detail pages
  for (const p of allProducts) {
    const slug = p?.slug || p?._id;
    if (!slug || isGarbageSlug(String(slug))) continue;
    push(`/product/${slug}`, p.updatedAt || p.updated_at, 0.64);
  }

  entries.sort((a, b) => (a.url || "").localeCompare(b.url || ""));
  return entries;
}
