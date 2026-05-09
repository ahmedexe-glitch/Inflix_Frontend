/**
 * Shared breadcrumb logic for UI (Breadcrumb.jsx) and JSON-LD (buildPageJsonLd).
 * getBreadcrumbs(pathname) returns [{ label, href }] so schema and visible trail stay in sync.
 */

const BREADCRUMB_MAP = {
  "/about": [{ label: "About", href: "/about" }],
  "/admin": [{ label: "Admin", href: "/admin" }],
  "/blog": [{ label: "Blog", href: "/blog" }],
  "/contact-us": [{ label: "Contact Us", href: "/contact-us" }],
  "/digital-services": [{ label: "Digital Services", href: "/digital-services" }],
  "/login": [{ label: "Login", href: "/login" }],
  "/other-useful-links": [{ label: "Other Useful Links", href: "/other-useful-links" }],
  "/portfolio": [{ label: "Portfolio", href: "/portfolio" }],
  "/terms-and-conditions": [{ label: "Terms and Conditions", href: "/terms-and-conditions" }],
  "/privacy-policy": [{ label: "Privacy Policy", href: "/privacy-policy" }],
  "/product": [{ label: "Shop", href: "/shop" }],
  "/shop": [{ label: "Shop", href: "/shop" }],
  "/cart": [{ label: "Cart", href: "/cart" }],
  "/checkout": [{ label: "Checkout", href: "/checkout" }],
};

function productSlugToLabel(segment) {
  try {
    const decoded = decodeURIComponent(segment);
    const words = decoded.replace(/[-_]/g, " ").trim().split(/\s+/);
    const hasPriceOrJunk =
      words.length > 4 ||
      words.some((w) => /original|price|was/i.test(w) || /^\d+\.?\d*$/.test(w));
    const useWords = hasPriceOrJunk ? words.slice(0, 2) : words;
    const raw = useWords.join(" ");
    return raw.replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return segment;
  }
}

function segmentToLabel(segment, isProductSlug) {
  if (isProductSlug) return productSlugToLabel(segment);
  try {
    return decodeURIComponent(segment)
      .replace(/[-_]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return segment;
  }
}

/**
 * Get breadcrumb items for a pathname. Same logic as Breadcrumb.jsx so JSON-LD matches the UI.
 * @param {string} pathname - e.g. "/digital-services/devops", "/shop", "/"
 * @returns {Array<{ label: string, href: string }>}
 */
export function getBreadcrumbs(pathname) {
  const normalized = typeof pathname === "string" ? pathname : "";
  const segments = normalized.split("/").filter(Boolean);

  if (segments.length === 0) {
    return [{ label: "Home", href: "/" }];
  }

  let breadcrumbs = [{ label: "Home", href: "/" }];

  for (const [route, customBreadcrumbs] of Object.entries(BREADCRUMB_MAP)) {
    if (normalized === route || normalized.startsWith(route + "/")) {
      breadcrumbs = [{ label: "Home", href: "/" }, ...customBreadcrumbs];
      const baseSegments = route.split("/").filter(Boolean).length;
      if (segments.length > baseSegments) {
        // /shop/page/2, /shop/page/3, ... → single crumb "Page N" (no link to /shop/page)
        const isShopPageN =
          route === "/shop" &&
          segments[baseSegments] === "page" &&
          segments.length > baseSegments + 1 &&
          /^\d+$/.test(segments[baseSegments + 1]);
        if (isShopPageN) {
          const pageNum = segments[baseSegments + 1];
          breadcrumbs.push({
            label: `Page ${pageNum}`,
            href: `/shop/page/${pageNum}`,
          });
        } else {
          for (let i = baseSegments; i < segments.length; i++) {
            const segment = segments[i];
            const isProductSlug = route === "/product" && i === segments.length - 1;
            const label = segmentToLabel(segment, isProductSlug);
            const href = "/" + segments.slice(0, i + 1).join("/");
            breadcrumbs.push({ label, href });
          }
        }
      }
      return breadcrumbs;
    }
  }

  const nonExistentParents = { product: "/shop", category: "/blog" };
  const isProductPath = segments[0]?.toLowerCase() === "product";
  segments.forEach((segment, index) => {
    const isProductSlug = isProductPath && index === segments.length - 1;
    const label = segmentToLabel(segment, isProductSlug);
    const segmentLower = segment.toLowerCase();
    const href =
      index === 0 && nonExistentParents[segmentLower]
        ? nonExistentParents[segmentLower]
        : "/" + segments.slice(0, index + 1).join("/");
    breadcrumbs.push({ label, href });
  });

  return breadcrumbs;
}

/**
 * Build Schema.org BreadcrumbList JSON-LD from pathname and base URL.
 * @param {string} pathname
 * @param {string} baseUrl - e.g. "https://yoursite.com" (no trailing slash)
 * @returns {object|null} BreadcrumbList script object or null if only one item (home)
 */
export function buildBreadcrumbListSchema(pathname, baseUrl) {
  const items = getBreadcrumbs(pathname);
  if (!items || items.length <= 1) return null;
  const base = baseUrl.replace(/\/+$/, "");
  const itemListElement = items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.label,
    item: `${base}${item.href === "/" ? "/" : item.href}`,
  }));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };
}
