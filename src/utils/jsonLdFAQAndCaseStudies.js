/**
 * Utilities for auto-generated FAQ and CaseStudies JSON-LD Schema (Schema.org).
 * Generates FAQPage schema and case study structured data.
 * Avoids base64/data URI images in schema (Google does not recommend them).
 */
import { stripHtmlToPlainText } from "./jsonLdBlog";

/** Only use image in schema if it's an http/https URL (not data: or base64). */
function isAbsoluteImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
}

/**
 * Generate FAQPage schema from FAQ array
 * https://schema.org/FAQPage
 */
export function generateFAQSchema(faqArray = [], pageUrl = "") {
  const validFaqs = Array.isArray(faqArray)
    ? faqArray.filter(
        (item) => (item?.question || "").trim() || (item?.answer || "").trim(),
      )
    : [];

  if (validFaqs.length === 0) return null;

  const mainEntity = validFaqs.map((faq) => ({
    "@type": "Question",
    name: (faq.question || "").trim() || "Question",
    acceptedAnswer: {
      "@type": "Answer",
      text: (faq.answer || "").trim() || "",
    },
  }));

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(pageUrl && { url: pageUrl }),
    mainEntity,
  };
}

/**
 * Slug or title to display name (e.g. "technology" -> "Technology").
 */
function slugToName(s) {
  if (!s || typeof s !== "string") return "";
  return s
    .trim()
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Generate Case Studies schema for a service page: ItemList with name "Case Studies"
 * and each item as a ListItem whose "item" is a Thing (validators expect Thing for ListItem.item).
 * https://schema.org/ItemList, https://schema.org/ListItem
 */
export function generateCaseStudiesSchema(caseStudies = [], pageUrl = "") {
  const validStudies = Array.isArray(caseStudies)
    ? caseStudies.filter(
        (item) =>
          (item?.title || "").trim() ||
          (item?.description || "").trim() ||
          (item?.slug || "").trim(),
      )
    : [];

  if (validStudies.length === 0) return null;

  const itemListElement = validStudies.map((study, index) => {
    const descRaw = study.description || "";
    const description = (typeof descRaw === "string"
      ? stripHtmlToPlainText(descRaw).trim()
      : ""
    ).slice(0, 300) || "";
    const name =
      (study.title || "").trim() ||
      slugToName(study.slug) ||
      "Case Study";
    const url = (study.buttonUrl || "").trim() || undefined;
    const itemThing = {
      "@type": "Thing",
      name,
      ...(description && { description }),
      ...(url && { url }),
      ...(isAbsoluteImageUrl(study.image) && { image: study.image.trim() }),
    };
    return {
      "@type": "ListItem",
      position: index + 1,
      name,
      ...(description && { description }),
      item: itemThing,
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Case Studies",
    ...(pageUrl && { url: pageUrl }),
    itemListElement,
  };
}

/**
 * Build article body text from FAQ and case studies data
 * Useful for adding to Service or Article schema articleBody
 */
export function buildArticleBodyFromFAQAndCaseStudies(
  faq = [],
  caseStudies = [],
) {
  const parts = [];

  // Add FAQ data to article body
  const validFaqs = Array.isArray(faq)
    ? faq.filter(
        (item) => (item?.question || "").trim() || (item?.answer || "").trim(),
      )
    : [];

  if (validFaqs.length > 0) {
    const faqTexts = validFaqs
      .map((f) => {
        const q = (f.question || "").trim();
        const a = (f.answer || "").trim();
        return q || a ? `${q}: ${a}` : "";
      })
      .filter(Boolean);

    if (faqTexts.length > 0) {
      parts.push("FAQ: " + faqTexts.join(" | "));
    }
  }

  // Add case studies data to article body
  const validStudies = Array.isArray(caseStudies)
    ? caseStudies.filter(
        (item) =>
          (item?.title || "").trim() || (item?.description || "").trim(),
      )
    : [];

  if (validStudies.length > 0) {
    const studyTexts = validStudies
      .map((s) => {
        const title = (s.title || "").trim();
        const desc = (s.description || "").trim();
        return title || desc ? `${title}: ${desc}` : "";
      })
      .filter(Boolean);

    if (studyTexts.length > 0) {
      parts.push("Case Studies: " + studyTexts.join(" | "));
    }
  }

  return parts.join("\n\n").trim() || "";
}

/**
 * Build full plain-text article body from a case study document.
 * Used for Schema.org Article.articleBody on case study detail pages.
 */
export function getArticleBodyFromCaseStudy(caseStudy) {
  if (!caseStudy) return "";
  const parts = [];

  if (caseStudy.description) {
    parts.push(stripHtmlToPlainText(caseStudy.description));
  }

  if (Array.isArray(caseStudy.blocks) && caseStudy.blocks.length > 0) {
    for (const block of caseStudy.blocks) {
      if (block?.type === "text" && block.body) {
        parts.push(stripHtmlToPlainText(block.body));
      }
    }
  }

  return parts.join("\n\n").trim() || "";
}

/**
 * Generate Article schema for a case study detail page
 * https://schema.org/Article
 */
export function generateCaseStudyDetailSchema(caseStudy, service, pageUrl, orgName, orgUrl, orgLogo) {
  if (!caseStudy) return null;
  const articleBody = getArticleBodyFromCaseStudy(caseStudy);
  const headline = (caseStudy.title || "").trim() || "Case Study";
  const description = (stripHtmlToPlainText(caseStudy.description || "")).slice(0, 160) || undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: pageUrl,
    ...(isAbsoluteImageUrl(caseStudy.image) && { image: caseStudy.image.trim() }),
    ...(articleBody && { articleBody }),
    author: {
      "@type": "Organization",
      name: orgName,
      url: orgUrl,
    },
    publisher: {
      "@type": "Organization",
      name: orgName,
      ...(orgLogo && {
        image: { "@type": "ImageObject", url: orgLogo },
      }),
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    ...(service?.title && {
      about: {
        "@type": "Service",
        name: service.title,
      },
    }),
  };
}

/**
 * Generate combined schema graph for a service page with FAQ and case studies
 * Returns a @graph that can be merged with other schemas
 */
export function generateServiceSchemaWithFAQAndCaseStudies(
  serviceTitle = "",
  pageUrl = "",
  faq = [],
  caseStudies = [],
) {
  const schemas = [];

  // Add FAQ schema if present
  const faqSchema = generateFAQSchema(faq, pageUrl);
  if (faqSchema) {
    schemas.push(faqSchema);
  }

  // Add case studies schema if present
  const caseStudiesSchema = generateCaseStudiesSchema(caseStudies, pageUrl);
  if (caseStudiesSchema) {
    schemas.push(caseStudiesSchema);
  }

  // Return graph if multiple schemas
  if (schemas.length > 1) {
    return {
      "@context": "https://schema.org",
      "@graph": schemas,
    };
  }

  // Return single schema if only one
  return schemas[0] || null;
}
