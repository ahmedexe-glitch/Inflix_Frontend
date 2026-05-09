/**
 * Build-time sitemap generator. Writes public/sitemap.xml so /sitemap.xml
 * is served as a static file from the CDN (reliable for crawlers/audits).
 *
 * Env vars (from .env, .env.local, or environment):
 *   NEXT_PUBLIC_SITE_URL - Canonical site URL (e.g. https://inflix-website-lvz1.vercel.app)
 *   NEXT_PUBLIC_BASE_URL - API base URL (e.g. https://inflix-backend.vercel.app/api)
 *   SITEMAP_STRICT       - "true" to fail build when API fetch fails
 */
const path = require("path");
const fs = require("fs");

require("dotenv").config({ path: path.join(__dirname, "..", ".env.local") });
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://inflix-website-lvz1.vercel.app")
    .replace(/\/+$/, ""); // no trailing slash

const API_BASE =
  (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api")
    .replace(/\/+$/, "");

// If true, fail the build when dynamic sources cannot be fetched.
// Recommended: true for production deployments.
const STRICT = process.env.SITEMAP_STRICT === "true";

// Only /shop is included; /shop/page/2, /shop/page/3, etc. are intentionally excluded
// so crawlers (e.g. Ahrefs) do not discover or report those noindex pagination URLs.
const staticRoutes = [
  { path: "/", priority: "1.00" },
  { path: "/about", priority: "0.80" },
  { path: "/digital-services", priority: "0.80" },
  { path: "/shop", priority: "0.80" },
  { path: "/portfolio", priority: "0.80" },
  { path: "/blog", priority: "0.80" },
  { path: "/contact-us", priority: "0.80" },
];

function toIso(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

const RESERVED = new Set([
  "about", "blog", "contact-us", "digital-services", "shop", "portfolio",
  "api", "_next", "_vercel", "admin", "dashboard", "login", "robots.txt", "sitemap.xml",
  "cart", "checkout", "category", "product", "other-useful-links",
]);

function isReservedSlug(slug) {
  return RESERVED.has(String(slug || "").trim().toLowerCase());
}

function isGarbageSlug(slug) {
  if (!slug || typeof slug !== "string") return true;

  const s = slug.trim();
  const lower = s.toLowerCase();

  if (!s) return true;
  if (s.includes("?") || s.includes("#")) return true;
  if (s.startsWith("/") || s.endsWith("/")) return true;

  if (lower === "undefined" || lower === "null" || lower === "nan") return true;

  if (lower.includes("original-price-was") || lower.includes("original-price")) return true;
  if (/\d{4}-\d{2}-\d{2}/.test(lower)) return true;
  if (/\d{10,}$/.test(lower)) return true;
  if (s.length > 120) return true;
  // Domain-like slugs (e.g. google.com) - treat as garbage; these create broken internal links
  if (/^[a-z0-9][a-z0-9.-]*\.(com|co\.uk|org|net|io|co)(\/|$)/i.test(lower)) return true;

  return false;
}

function normalizePath(p) {
  if (!p) return "/";
  const cleaned = String(p).trim().replace(/\/{2,}/g, "/");
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

function urlEntry({ loc, lastmod, priority, changefreq }) {
  // Keep output minimal; include tags only when you have real values.
  const lm = lastmod ? `<lastmod>${lastmod}</lastmod>\n    ` : "";
  const cf = changefreq ? `<changefreq>${changefreq}</changefreq>\n    ` : "";
  const pr = priority ? `<priority>${priority}</priority>\n    ` : "";

  return `  <url>
    <loc>${loc}</loc>
    ${lm}${cf}${pr}`.replace(/\s+\n/g, "\n") + `  </url>`;
}

async function fetchJson(url, label) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      const msg = `[sitemap] ${label} fetch failed: ${res.status} ${res.statusText} (${url})`;
      if (STRICT) throw new Error(msg);
      console.warn(msg);
      return null;
    }
    return await res.json();
  } catch (err) {
    const msg = `[sitemap] ${label} fetch error (${url}): ${err?.message || err}`;
    if (STRICT) throw new Error(msg);
    console.warn(msg);
    return null;
  }
}

async function main() {
  const seen = new Set();
  const entries = [];

  function pushUrl({ path, priority, lastmod, changefreq }) {
    const normalizedPath = normalizePath(path);
    const loc = `${SITE_URL}${normalizedPath}`;

    if (seen.has(loc)) return;
    seen.add(loc);

    entries.push(
      urlEntry({
        loc,
        priority,
        changefreq,
        lastmod: lastmod ? toIso(lastmod) : null,
      })
    );
  }

  // Static routes: omit lastmod unless you have real content dates.
  for (const r of staticRoutes) {
    pushUrl({ path: r.path, priority: r.priority });
  }

  // Services and their case studies
  const servicesRes = await fetchJson(`${API_BASE}/services`, "services");
  const services = Array.isArray(servicesRes) ? servicesRes : servicesRes?.data ?? [];
  for (const s of services) {
    if (!s?.slug) continue;
    if (isGarbageSlug(s.slug)) continue;

    pushUrl({
      path: `/digital-services/${s.slug}`,
      priority: "0.64",
      lastmod: s.updatedAt || s.updated_at || null,
    });
  }

  // Blogs
  const blogsRes = await fetchJson(`${API_BASE}/blogs`, "blogs");
  const blogs = blogsRes?.data ?? [];
  for (const b of blogs) {
    if (!b?.slug) continue;
    if (isGarbageSlug(b.slug) || isReservedSlug(b.slug)) continue;

    pushUrl({
      path: `/${b.slug}`,
      priority: "0.64",
      lastmod: b.updatedAt || b.updated_at || null,
    });
  }

  // Categories
  const categoriesRes = await fetchJson(`${API_BASE}/blogs/categories`, "blog categories");
  const categories = categoriesRes?.data ?? [];
  for (const c of categories) {
    const raw = typeof c === "string" ? c : c?.name ?? c?.slug ?? "";
    const trimmed = String(raw).trim();
    if (!trimmed) continue;

    const encoded = encodeURIComponent(trimmed.toLowerCase());
    pushUrl({ path: `/category/${encoded}`, priority: "0.51" });
  }

  // Footer other links
  const footerRes = await fetchJson(`${API_BASE}/footer`, "footer");
  const otherLinks = footerRes?.data?.[0]?.otherLinks ?? [];
  for (const link of otherLinks) {
    const slug = link?.slug;
    if (!slug || isGarbageSlug(slug) || isReservedSlug(slug)) continue;

    pushUrl({
      path: `/${slug}`,
      priority: "0.51",
      lastmod: link?.updatedAt || null,
    });
  }

  // Product detail pages (API caps limit at 50; paginate to fetch all)
  let allProducts = [];
  let productsPage = 1;
  let productsTotal = 0;
  const PRODUCTS_LIMIT = 50;
  while (true) {
    const productsRes = await fetchJson(
      `${API_BASE}/products?page=${productsPage}&limit=${PRODUCTS_LIMIT}`,
      "products"
    );
    const chunk = Array.isArray(productsRes?.data) ? productsRes.data : [];
    allProducts = allProducts.concat(chunk);
    const pag = productsRes?.pagination ?? {};
    productsTotal = pag.total ?? allProducts.length;
    if (chunk.length < PRODUCTS_LIMIT || productsPage >= (pag.totalPages ?? 1))
      break;
    productsPage++;
  }
  for (const p of allProducts) {
    const slug = p?.slug || p?._id;
    if (!slug || isGarbageSlug(String(slug))) continue;
    pushUrl({
      path: `/product/${slug}`,
      priority: "0.64",
      lastmod: p.updatedAt || p.updated_at || null,
    });
  }

  entries.sort((a, b) => {
    const locA = (a.match(/<loc>([^<]+)<\/loc>/) || [])[1] || "";
    const locB = (b.match(/<loc>([^<]+)<\/loc>/) || [])[1] || "";
    return locA.localeCompare(locB);
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>
`;

  const outPath = path.join(__dirname, "..", "public", "sitemap.xml");
  fs.writeFileSync(outPath, xml, "utf8");

  console.log(`[sitemap] Wrote ${outPath} (${entries.length} URLs)`);
  if (!blogsRes || !servicesRes) {
    console.log(`[sitemap] STRICT=${STRICT} (set SITEMAP_STRICT=true to fail build on missing dynamic data)`);
  }
}

main().catch((err) => {
  console.error("generate-sitemap failed:", err);
  process.exit(1);
});
