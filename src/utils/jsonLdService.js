/**
 * Utilities for auto-generated Service page JSON-LD (Schema.org Service + Article body).
 * Uses Schema.org Type: Thing > Intangible > Service.
 * Only outputs http(s) image URLs in schema (no base64/data URIs).
 *
 * Service properties: aggregateRating, areaServed, audience, availableChannel, award, brand,
 * broker, category, hasCertification, hasOfferCatalog, hoursAvailable, isRelatedTo, isSimilarTo,
 * logo, offers, provider, providerMobility, review, serviceOutput, serviceType, slogan,
 * termsOfService. Thing: additionalType, alternateName, description, disambiguatingDescription,
 * identifier, image, mainEntityOfPage, name, potentialAction, sameAs, subjectOf, url.
 */
import { stripHtmlToPlainText } from "./jsonLdBlog";

function isAbsoluteImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  const t = url.trim();
  return t.startsWith("http://") || t.startsWith("https://");
}

/** Normalize areaServed to Schema.org (AdministrativeArea, GeoShape, Place, or Text). */
function normalizeAreaServed(areaServed) {
  if (!areaServed) return undefined;
  if (Array.isArray(areaServed)) {
    const out = areaServed
      .map((a) => {
        if (!a) return null;
        const typeKey = "@type";
        if (typeof a === "object" && a !== null && (a[typeKey] || a.type || a.name)) {
          return { [typeKey]: a[typeKey] || a.type || "Place", name: a.name != null ? a.name : a };
        }
        const s = String(a).trim();
        return s ? { [typeKey]: "Place", name: s } : null;
      })
      .filter(Boolean);
    return out.length === 0 ? undefined : out.length === 1 ? out[0] : out;
  }
  if (typeof areaServed === "object" && areaServed !== null) {
    const typeKey = "@type";
    return { [typeKey]: areaServed[typeKey] || "Place", ...areaServed };
  }
  const s = String(areaServed).trim();
  return s || undefined;
}

/** Normalize brand to Schema.org Brand or Organization. */
function normalizeBrand(brand) {
  if (!brand) return undefined;
  const typeKey = "@type";
  if (typeof brand === "object" && brand !== null) {
    return { [typeKey]: brand[typeKey] || "Brand", ...brand };
  }
  const s = String(brand).trim();
  return s ? { [typeKey]: "Brand", name: s } : undefined;
}

/**
 * Build schema.org Service JSON-LD from service data (auto-generated per service page).
 * Outputs only Schema.org Service + Thing properties; all optional except name, url, provider.
 *
 * @param {object} service - Service document (title, slug, tagline, description, image, etc.)
 * @param {string} serviceUrl - Canonical URL of the service page
 * @param {string} orgName - Organization name (provider)
 * @param {string} orgUrl - Organization URL
 * @param {string} [orgLogo] - Organization logo URL (ImageObject or URL)
 * @returns {object} Schema.org Service script object (with @context)
 */
export function buildServiceSchema(service, serviceUrl, orgName, orgUrl, orgLogo) {
  if (!service || !serviceUrl) return null;

  const name = service.title || service.name || "Service";
  const descriptionRaw =
    service.tagline || service.description || service.fullDescription || "";
  const description =
    typeof descriptionRaw === "string"
      ? stripHtmlToPlainText(descriptionRaw).slice(0, 160).trim() || undefined
      : undefined;

  const provider = {
    "@type": "Organization",
    name: orgName,
    url: orgUrl,
    ...(isAbsoluteImageUrl(orgLogo) && { logo: orgLogo.trim() }),
  };

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    url: serviceUrl,
    provider,
    mainEntityOfPage: { "@type": "WebPage", "@id": serviceUrl },
  };

  // Thing
  if (description) schema.description = description;
  if (service.disambiguatingDescription)
    schema.disambiguatingDescription = service.disambiguatingDescription;
  if (isAbsoluteImageUrl(service.image)) schema.image = service.image.trim();
  if (isAbsoluteImageUrl(service.logo)) schema.logo = service.logo.trim();
  if (service.slug) schema.identifier = service.slug;
  if (service.alternateName) schema.alternateName = service.alternateName;
  if (service.additionalType) schema.additionalType = service.additionalType;
  if (service.potentialAction) schema.potentialAction = service.potentialAction;
  if (service.subjectOf) schema.subjectOf = service.subjectOf;
  if (service.owner) schema.owner = service.owner;

  // Service
  if (service.tagline) schema.slogan = service.tagline;
  if (service.category) schema.category = service.category;
  if (service.serviceType) schema.serviceType = service.serviceType;
  const areaServedNorm = normalizeAreaServed(service.areaServed);
  if (areaServedNorm) schema.areaServed = areaServedNorm;
  if (service.serviceArea) schema.serviceArea = service.serviceArea;
  if (service.termsOfService) schema.termsOfService = service.termsOfService;
  if (service.award) schema.award = service.award;
  if (service.providerMobility) schema.providerMobility = service.providerMobility;
  const brandNorm = normalizeBrand(service.brand);
  if (brandNorm) schema.brand = brandNorm;
  if (service.broker) schema.broker = service.broker;

  if (service.aggregateRating && typeof service.aggregateRating === "object") {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ...(service.aggregateRating.ratingValue != null && {
        ratingValue: service.aggregateRating.ratingValue,
      }),
      ...(service.aggregateRating.reviewCount != null && {
        reviewCount: service.aggregateRating.reviewCount,
      }),
      ...(service.aggregateRating.bestRating != null && {
        bestRating: service.aggregateRating.bestRating,
      }),
      ...(service.aggregateRating.worstRating != null && {
        worstRating: service.aggregateRating.worstRating,
      }),
    };
  }

  if (Array.isArray(service.review) && service.review.length > 0) {
    schema.review = service.review.slice(0, 10).map((r) => {
      const rev =
        typeof r === "object" && r !== null
          ? r
          : { reviewBody: String(r) };
      return {
        "@type": "Review",
        ...(rev.author && { author: rev.author }),
        ...(rev.datePublished && { datePublished: rev.datePublished }),
        ...(rev.reviewBody && { reviewBody: rev.reviewBody }),
        ...(rev.reviewRating != null && { reviewRating: rev.reviewRating }),
      };
    });
  }

  if (service.hoursAvailable && typeof service.hoursAvailable === "object") {
    schema.hoursAvailable = Array.isArray(service.hoursAvailable)
      ? service.hoursAvailable.map((h) => ({
          "@type": "OpeningHoursSpecification",
          ...h,
        }))
      : { "@type": "OpeningHoursSpecification", ...service.hoursAvailable };
  }

  if (service.offers && typeof service.offers === "object") {
    schema.offers = Array.isArray(service.offers)
      ? service.offers.map((o) => ({ "@type": "Offer", ...o }))
      : { "@type": "Offer", ...service.offers };
  }

  // Service (continued)
  if (service.audience) schema.audience = service.audience;
  if (service.hasCertification) schema.hasCertification = service.hasCertification;
  if (service.hasOfferCatalog) schema.hasOfferCatalog = service.hasOfferCatalog;
  if (service.serviceOutput) schema.serviceOutput = service.serviceOutput;
  if (service.isRelatedTo) schema.isRelatedTo = service.isRelatedTo;
  if (service.isSimilarTo) schema.isSimilarTo = service.isSimilarTo;
  if (service.availableChannel) {
    const ch = service.availableChannel;
    schema.availableChannel = Array.isArray(ch)
      ? ch.map((c) => (typeof c === "object" && c && c["@type"] ? c : { "@type": "ServiceChannel", ...c }))
      : typeof ch === "object" && ch ? { "@type": "ServiceChannel", ...ch } : ch;
  }
  // Thing: sameAs (URL or array of URLs)
  if (service.sameAs) {
    const sameAsList = Array.isArray(service.sameAs)
      ? service.sameAs.filter((u) => u && String(u).trim().startsWith("http"))
      : [String(service.sameAs).trim()].filter((u) => u.startsWith("http"));
    if (sameAsList.length > 0) schema.sameAs = sameAsList.length === 1 ? sameAsList[0] : sameAsList;
  }

  return schema;
}

/**
 * Schema.org Service + Thing properties the builder can output (when present in service data).
 * Service: aggregateRating, areaServed, audience, availableChannel, award, brand, broker, category,
 * hasCertification, hasOfferCatalog, hoursAvailable, isRelatedTo, isSimilarTo, logo, offers,
 * provider, providerMobility, review, serviceOutput, serviceType, slogan, termsOfService.
 * Thing: additionalType, alternateName, description, disambiguatingDescription, identifier, image,
 * mainEntityOfPage, name, owner, potentialAction, sameAs, subjectOf, url.
 * areaServed and brand are normalized to Place/Brand when given as string or array.
 */
export const SERVICE_SCHEMA_EXPECTED_PROPERTIES = [
  "@context",
  "@type",
  "name",
  "url",
  "description",
  "disambiguatingDescription",
  "image",
  "logo",
  "mainEntityOfPage",
  "identifier",
  "alternateName",
  "additionalType",
  "sameAs",
  "potentialAction",
  "subjectOf",
  "owner",
  "provider",
  "slogan",
  "category",
  "serviceType",
  "areaServed",
  "serviceArea",
  "termsOfService",
  "award",
  "providerMobility",
  "aggregateRating",
  "review",
  "hoursAvailable",
  "offers",
  "audience",
  "brand",
  "broker",
  "hasCertification",
  "hasOfferCatalog",
  "serviceOutput",
  "isRelatedTo",
  "isSimilarTo",
  "availableChannel",
];

/**
 * Build full plain-text article body from a service document.
 * Used for Schema.org Article.articleBody on service detail pages.
 */
export function getArticleBodyFromService(service) {
  if (!service) return "";
  const parts = [];

  if (service.fullDescription) {
    parts.push(stripHtmlToPlainText(service.fullDescription));
  }
  if (service.description && service.description !== service.fullDescription) {
    parts.push(stripHtmlToPlainText(service.description));
  }

  if (Array.isArray(service.blocks) && service.blocks.length > 0) {
    for (const block of service.blocks) {
      if (block?.type === "text" && block.body) {
        parts.push(stripHtmlToPlainText(block.body));
      }
    }
  }

  if (service.featuresDescription) {
    parts.push(stripHtmlToPlainText(service.featuresDescription));
  }
  const featList = Array.isArray(service.features) ? service.features : [];
  if (featList.length > 0) {
    parts.push("Key features: " + featList.map((f) => String(f ?? "")).filter(Boolean).join(". "));
  }

  const techList = Array.isArray(service.technologies) ? service.technologies : [];
  if (techList.length > 0) {
    const techTexts = techList
      .map((t) => {
        if (t == null) return "";
        if (typeof t === "string") return t.trim();
        const title = (t.title != null ? String(t.title) : "").trim();
        const desc = (t.description != null ? String(t.description) : "").trim();
        return [title, desc].filter(Boolean).join(": ");
      })
      .filter(Boolean);
    if (techTexts.length > 0) {
      parts.push("Technologies: " + techTexts.join(". "));
    }
  }

  const benefitsList = Array.isArray(service.benefits) ? service.benefits : [];
  if (benefitsList.length > 0) {
    parts.push("Benefits: " + benefitsList.map((b) => String(b ?? "")).filter(Boolean).join(". "));
  }
  const processList = Array.isArray(service.process) ? service.process : [];
  if (processList.length > 0) {
    parts.push("Process: " + processList.map((p) => String(p ?? "")).filter(Boolean).join(". "));
  }

  const sections = Array.isArray(service.customSections) ? service.customSections : [];
  for (const sec of sections) {
    if (sec && sec.content) parts.push(stripHtmlToPlainText(sec.content));
    const listItems = sec?.listItems;
    if (Array.isArray(listItems) && listItems.length > 0) {
      parts.push(listItems.map((i) => String(i ?? "")).filter(Boolean).join(". "));
    } else if (listItems && typeof listItems === "string") {
      parts.push(listItems.trim());
    }
  }

  const faqList = Array.isArray(service.faq) ? service.faq : [];
  if (faqList.length > 0) {
    const faqTexts = faqList
      .map((f) => {
        if (!f || (typeof f !== "object" && typeof f !== "string")) return "";
        const q = (f.question != null ? String(f.question) : "").trim();
        const a = (f.answer != null ? String(f.answer) : "").trim();
        return q || a ? `${q}: ${a}` : "";
      })
      .filter(Boolean);
    if (faqTexts.length > 0) {
      parts.push("FAQ: " + faqTexts.join(" "));
    }
  }

  return parts.join("\n\n").trim() || "";
}
