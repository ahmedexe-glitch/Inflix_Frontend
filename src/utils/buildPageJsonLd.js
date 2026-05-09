/**
 * Build page-specific JSON-LD scripts (Article, Service, Case Study, Product).
 * Used by root layout to build page-level JSON-LD from route content.
 */
import { getArticleBodyFromBlog, getAuthorFromBlog } from "@/utils/jsonLdBlog";
import { buildServiceSchema } from "@/utils/jsonLdService";
import {
  generateFAQSchema,
  generateCaseStudiesSchema,
} from "@/utils/jsonLdFAQAndCaseStudies";
import { buildBreadcrumbListSchema } from "@/utils/breadcrumbs";

const RESERVED_SLUGS = new Set([
  "about",
  "blog",
  "shop",
  "portfolio",
  "contact-us",
  "cart",
  "checkout",
  "login",
  "admin",
  "digital-services",
  "category",
  "other-useful-links",
  "product",
]);

/**
 * @param {string} pathname
 * @param {{ type: string, blogData?: any, service?: any, caseStudy?: any, serviceSlug?: string, caseSlug?: string, serviceData?: any, slugFromPath?: string } | null} jsonLdContextFromRoute
 * @param {{ organization?: { name?: string, url?: string, logo?: string } } | null} jl
 * @param {Record<string, any>} dynamicPageMeta
 * @param {string} baseUrl
 * @returns {Array<object>} Array of JSON-LD script objects
 */
export function buildPageJsonLd(
  pathname,
  jsonLdContextFromRoute,
  jl,
  dynamicPageMeta,
  baseUrl
) {
  if (!jl) return [];
  const scriptsArr = [];
  const orgName = jl.organization?.name || "Inflix";
  const orgUrl = jl.organization?.url || baseUrl;
  const orgRef = { "@type": "Organization", name: orgName, url: orgUrl };

  {
    const pathParts = pathname.replace(/^\/+/, "").split("/").filter(Boolean);
    if (pathParts.length === 1 && !RESERVED_SLUGS.has(pathParts[0])) {
      const blogSlug = pathParts[0];
      const meta = dynamicPageMeta[`blog:${blogSlug}`];
      const customSchemaRaw =
        meta?.customSchema && typeof meta.customSchema === "string"
          ? meta.customSchema.trim()
          : "";

      const blogData =
        jsonLdContextFromRoute?.type === "blog" &&
        jsonLdContextFromRoute?.blogData
          ? jsonLdContextFromRoute.blogData
          : null;
      const blogUrl = `${baseUrl}/${blogSlug}`;
      const orgLogo = jl.organization?.logo;

      // Content-first: auto BlogPosting from blog data (or legacy Article from meta)
      const contentScripts = [];
      if (blogData) {
        const articleBody = getArticleBodyFromBlog(blogData);
        const datePublished = blogData.createdAt
          ? new Date(blogData.createdAt).toISOString().split("T")[0]
          : undefined;
        const dateModified = blogData.updatedAt
          ? new Date(blogData.updatedAt).toISOString().split("T")[0]
          : datePublished;
        const authorData = getAuthorFromBlog(blogData, orgName, orgUrl);
        contentScripts.push({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: blogData.title || "Blog",
          description: (blogData.description || "").slice(0, 160) || undefined,
          image: blogData.image || blogData.imageUrl || undefined,
          datePublished: datePublished || undefined,
          dateModified: dateModified || undefined,
          articleBody: articleBody || undefined,
          ...(authorData && { author: authorData }),
          publisher: {
            "@type": "Organization",
            name: orgName,
            ...(orgLogo && { image: { "@type": "ImageObject", url: orgLogo } }),
          },
          mainEntityOfPage: { "@type": "WebPage", "@id": blogUrl },
        });
        if (
          blogData.faq &&
          Array.isArray(blogData.faq) &&
          blogData.faq.length > 0
        ) {
          const faqSchema = generateFAQSchema(blogData.faq, blogUrl);
          if (faqSchema) contentScripts.push(faqSchema);
        }
      } else if (!customSchemaRaw && meta?.jsonLd) {
        const j = meta.jsonLd;
        const headline = j?.headline || j?.name;
        if (headline) {
          contentScripts.push({
            "@context": "https://schema.org",
            "@type": "Article",
            headline,
            url: blogUrl,
            publisher: orgRef,
            ...(j?.description && { description: j.description }),
            ...(j?.image && { image: j.image }),
            ...(j?.datePublished && { datePublished: j.datePublished }),
            ...(j?.dateModified && { dateModified: j.dateModified }),
            ...(j?.author && {
              author: { "@type": "Person", name: j.author },
            }),
          });
        }
      }

      // Parse custom schemas (admin-pasted); support array of objects or array of strings
      const customObjects = [];
      if (customSchemaRaw) {
        try {
          const parsed = JSON.parse(customSchemaRaw);
          if (Array.isArray(parsed)) {
            parsed.forEach((item) => {
              if (item && typeof item === "object") {
                customObjects.push(item);
              } else if (typeof item === "string" && item.trim()) {
                try {
                  const obj = JSON.parse(item.trim());
                  if (obj && typeof obj === "object") customObjects.push(obj);
                } catch (_) {}
              }
            });
          } else if (parsed && typeof parsed === "object") {
            customObjects.push(parsed);
          }
        } catch (_) {}
      }

      // Article slot: treat Article and BlogPosting as same (one article per page, no duplication)
      const getSchemaType = (script) => {
        const t = script && script["@type"];
        if (Array.isArray(t) && t.length > 0) return t[t.length - 1];
        return typeof t === "string" ? t : null;
      };
      const isArticleType = (type) =>
        type === "Article" || type === "BlogPosting";

      const merged = [...contentScripts];
      for (const customObj of customObjects) {
        const customType = getSchemaType(customObj);
        if (!customType) {
          merged.push(customObj);
          continue;
        }
        if (isArticleType(customType)) {
          const idx = merged.findIndex((s) =>
            isArticleType(getSchemaType(s))
          );
          if (idx >= 0) {
            merged[idx] = customObj;
          } else {
            merged.push(customObj);
          }
        } else {
          merged.push(customObj);
        }
      }

      merged.forEach((script) => {
        if (script && typeof script === "object") scriptsArr.push(script);
      });
    }
  }

  // Service detail (output when path and data present)
  if (
    pathname.startsWith("/digital-services/") &&
    pathname !== "/digital-services" &&
    !pathname.includes("/case-studies/")
  ) {
    const slugFromPath =
      pathname.slice("/digital-services/".length).split("/")[0] || "";
    const serviceUrl = `${baseUrl}/digital-services/${slugFromPath}`;
    const meta = dynamicPageMeta[`service:${slugFromPath}`];
    const customSchemaRaw =
      meta?.customSchema && typeof meta.customSchema === "string"
        ? meta.customSchema.trim()
        : "";

    const serviceData =
      jsonLdContextFromRoute?.type === "service" &&
      jsonLdContextFromRoute?.serviceData
        ? jsonLdContextFromRoute.serviceData
        : null;
    const orgLogo = jl.organization?.logo;

    // Content-first: build auto-generated scripts from service data (variable FAQs, case studies, etc.)
    const contentScripts = [];
    if (serviceData) {
      try {
        const serviceSchema = buildServiceSchema(
          serviceData,
          serviceUrl,
          orgName,
          orgUrl,
          orgLogo
        );
        if (serviceSchema) contentScripts.push(serviceSchema);
        if (
          serviceData.faq &&
          Array.isArray(serviceData.faq) &&
          serviceData.faq.length > 0
        ) {
          const faqSchema = generateFAQSchema(serviceData.faq, serviceUrl);
          if (faqSchema) contentScripts.push(faqSchema);
        }
        if (
          serviceData.caseStudies &&
          Array.isArray(serviceData.caseStudies) &&
          serviceData.caseStudies.length > 0
        ) {
          const csSchema = generateCaseStudiesSchema(
            serviceData.caseStudies,
            serviceUrl
          );
          if (csSchema) contentScripts.push(csSchema);
        }
      } catch (_) {}
    } else if (!customSchemaRaw && meta?.jsonLd?.name) {
      const j = meta.jsonLd;
      contentScripts.push({
        "@context": "https://schema.org",
        "@type": "Service",
        name: j.name,
        url: serviceUrl,
        provider: orgRef,
        ...(j?.description && { description: j.description }),
        ...(j?.image && { image: j.image }),
      });
    }

    // Parse custom schemas (admin-pasted); support array of objects or array of strings
    const customObjects = [];
    if (customSchemaRaw) {
      try {
        const parsed = JSON.parse(customSchemaRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item && typeof item === "object") {
              customObjects.push(item);
            } else if (typeof item === "string" && item.trim()) {
              try {
                const obj = JSON.parse(item.trim());
                if (obj && typeof obj === "object") customObjects.push(obj);
              } catch (_) {}
            }
          });
        } else if (parsed && typeof parsed === "object") {
          customObjects.push(parsed);
        }
      } catch (_) {}
    }

    // Primary @type for matching (Schema.org can use string or array like ["Thing", "Service"])
    const getSchemaType = (script) => {
      const t = script && script["@type"];
      if (Array.isArray(t) && t.length > 0) return t[t.length - 1];
      return typeof t === "string" ? t : null;
    };

    // Merge: content first, then custom overlay by @type (custom replaces content for same type; new types appended)
    const merged = [...contentScripts];
    for (const customObj of customObjects) {
      const customType = getSchemaType(customObj);
      if (!customType) {
        merged.push(customObj);
        continue;
      }
      const idx = merged.findIndex((s) => getSchemaType(s) === customType);
      if (idx >= 0) {
        merged[idx] = customObj;
      } else {
        merged.push(customObj);
      }
    }

    merged.forEach((script) => {
      if (script && typeof script === "object") scriptsArr.push(script);
    });
  }

  // Other useful link (footer link) – same as services: content-first Service, then custom overlay
  // Runs for /other-useful-links/[slug] or root-level slug that layout resolved to a footer link
  const otherUsefulLinkData =
    jsonLdContextFromRoute?.type === "otherUsefulLink" && jsonLdContextFromRoute?.linkData
      ? jsonLdContextFromRoute.linkData
      : null;
  if (otherUsefulLinkData) {
    const linkUrl = `${baseUrl}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
    const linkData = otherUsefulLinkData;

    const contentScripts = [];
    if (linkData) {
      const name = linkData.title || "Service";
      const description =
        typeof linkData.description === "string"
          ? linkData.description.trim().slice(0, 160) || undefined
          : undefined;
      const image =
        typeof linkData.image === "string" && linkData.image.trim().startsWith("http")
          ? linkData.image.trim()
          : undefined;
      contentScripts.push({
        "@context": "https://schema.org",
        "@type": "Service",
        name,
        url: linkUrl,
        provider: orgRef,
        ...(description && { description }),
        ...(image && { image }),
      });
      if (
        linkData.faq &&
        Array.isArray(linkData.faq) &&
        linkData.faq.length > 0
      ) {
        const faqSchema = generateFAQSchema(linkData.faq, linkUrl);
        if (faqSchema) contentScripts.push(faqSchema);
      }
    }

    const customObjects = [];
    if (linkData?.customSchemas && Array.isArray(linkData.customSchemas)) {
      linkData.customSchemas.forEach((item) => {
        if (typeof item === "string" && item.trim()) {
          try {
            const obj = JSON.parse(item.trim());
            if (obj && typeof obj === "object") customObjects.push(obj);
          } catch (_) {}
        } else if (item && typeof item === "object") {
          customObjects.push(item);
        }
      });
    }

    const getSchemaType = (script) => {
      const t = script && script["@type"];
      if (Array.isArray(t) && t.length > 0) return t[t.length - 1];
      return typeof t === "string" ? t : null;
    };
    const merged = [...contentScripts];
    for (const customObj of customObjects) {
      const customType = getSchemaType(customObj);
      if (!customType) {
        merged.push(customObj);
        continue;
      }
      const idx = merged.findIndex((s) => getSchemaType(s) === customType);
      if (idx >= 0) {
        merged[idx] = customObj;
      } else {
        merged.push(customObj);
      }
    }
    merged.forEach((script) => {
      if (script && typeof script === "object") scriptsArr.push(script);
    });
  }

  // Product (output when path and data present) – Google requires name, image, and offers (price, priceCurrency, availability)
  if (
    pathname.startsWith("/product/") &&
    pathname !== "/product"
  ) {
    const slug = pathname.slice("/product/".length).split("/")[0] || "";
    if (slug) {
      const productFromRoute = jsonLdContextFromRoute?.product;
      const j = productFromRoute?.jsonLd && typeof productFromRoute.jsonLd === "object"
        ? productFromRoute.jsonLd
        : dynamicPageMeta[`product:${slug}`]?.jsonLd;
      const productUrl = `${baseUrl}/product/${slug}`;

      function toSchemaAvailability(v) {
        if (!v || typeof v !== "string") return "https://schema.org/InStock";
        const s = String(v).trim();
        if (s.startsWith("http")) return s;
        const name = s.replace(/^https?:\/\/schema\.org\//i, "").trim() || "InStock";
        return `https://schema.org/${name}`;
      }

      // Full schema object from admin (single JSON-LD object like services-cards)
      if (j && j["@context"] && j["@type"]) {
        const merged = { ...j, url: j.url || productUrl };
        if (!merged.image && productFromRoute?.image) merged.image = productFromRoute.image;
        if (!merged.offers || typeof merged.offers !== "object") {
          merged.offers = {
            "@type": "Offer",
            price: (j?.price != null && j?.price !== "") ? String(j.price) : "0",
            priceCurrency: j?.priceCurrency || "GBP",
            url: productUrl,
            availability: toSchemaAvailability(j?.availability),
          };
        } else if (merged.offers && !merged.offers.availability) {
          merged.offers.availability = toSchemaAvailability(j?.availability);
        }
        scriptsArr.push(merged);
      } else {
        // Legacy shape: require name and image for valid Product schema
        const name = j?.name || productFromRoute?.title;
        const image = productFromRoute?.image || j?.image;
        if (name && image) {
          const priceVal = j?.price != null && j?.price !== "" ? String(j.price) : "0";
          scriptsArr.push({
            "@context": "https://schema.org",
            "@type": "Product",
            name,
            url: productUrl,
            image,
            ...(j?.description && { description: j.description }),
            offers: {
              "@type": "Offer",
              price: priceVal,
              priceCurrency: j?.priceCurrency || "GBP",
              url: productUrl,
              availability: toSchemaAvailability(j?.availability),
            },
          });
        }
      }
    }
  }

  // BreadcrumbList (all non-admin pages with more than Home)
  if (!pathname.startsWith("/admin")) {
    const breadcrumbSchema = buildBreadcrumbListSchema(pathname, baseUrl);
    if (breadcrumbSchema) scriptsArr.push(breadcrumbSchema);
  }

  return scriptsArr;
}
