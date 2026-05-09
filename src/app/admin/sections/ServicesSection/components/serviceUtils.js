import { DEFAULT_SERVICE_BLOCKS } from "./constants";

export function serviceBlockKey() {
  return `block-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function withBlockKeys(blocks, serviceId = null) {
  return blocks.map((b, i) => ({
    ...b,
    _key: b._key || (serviceId ? `block-${serviceId}-${i}` : serviceBlockKey()),
  }));
}

/** Add _key to blocks inside a column. */
export function withRowBlockKeys(blocks) {
  return (blocks || []).map((b) => ({
    ...b,
    _key: b._key || serviceBlockKey(),
  }));
}

/** Ensure each column in a row has _key on its blocks. */
export function normalizeRowColumns(columns) {
  return (columns || []).map((col) => ({
    blocks: withRowBlockKeys(col.blocks || []),
  }));
}

/** Get the first text block body from content rows (for syncing description to backend). */
export function getFirstTextBodyFromContentRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return "";
  for (const row of rows) {
    const cols = row.columns || [];
    for (const col of cols) {
      const blocks = col.blocks || [];
      for (const b of blocks) {
        if (b.type === "text" && b.body != null) return String(b.body);
      }
    }
  }
  return "";
}

/** Normalize a raw API service to the shape used in the list/form (same as fetch). */
export function normalizeServiceFromApi(service) {
  if (!service) return null;
  const rawBlocks =
    Array.isArray(service.blocks) && service.blocks.length > 0
      ? service.blocks.map((b) => ({
          type: b.type === "image" ? "image" : "text",
          image: b.type === "image" && b.image ? b.image : null,
          imageAlt: b.type === "image" && b.imageAlt != null ? String(b.imageAlt) : "",
          body: b.type === "text" && b.body != null ? String(b.body) : "",
        }))
      : [];
  const loadedBlocks =
    rawBlocks.length > 0
      ? rawBlocks
      : [...DEFAULT_SERVICE_BLOCKS.map((b) => ({ ...b }))];
  const descRows = Array.isArray(service.descriptionContentRows) && service.descriptionContentRows.length > 0
    ? service.descriptionContentRows.map((row) => ({
        rowLayout: row.rowLayout && ["100", "50/50", "33/66", "66/33", "33/33/33", "25/50/25"].includes(row.rowLayout) ? row.rowLayout : "100",
        columns: normalizeRowColumns(
          (row.columns || []).map((col) => ({
            blocks: (col.blocks || []).map((b) => {
              const block = {
                type: b.type === "image" ? "image" : "text",
                image: b.type === "image" && b.image ? b.image : null,
                imageAlt: b.type === "image" && b.imageAlt != null ? String(b.imageAlt) : "",
                body: b.type === "text" && b.body != null ? String(b.body) : "",
              };
              if (b.type === "image") {
                const w = b.imageWidth != null ? Number(b.imageWidth) : null;
                const h = b.imageHeight != null ? Number(b.imageHeight) : null;
                block.imageWidth = (w > 0 && !Number.isNaN(w)) ? w : null;
                block.imageHeight = (h > 0 && !Number.isNaN(h)) ? h : null;
              }
              return block;
            }),
          }))
        ),
      }))
    : null;
  const description = service.description || "";
  return {
    _id: service._id || null,
    __v: service.__v != null ? service.__v : 0,
    slug: service.slug || "",
    title: service.title || "",
    navbarLabel: service.navbarLabel != null ? String(service.navbarLabel).trim() : "",
    tagline: service.tagline || "",
    icon:
      service.icon && String(service.icon).trim()
        ? String(service.icon).trim()
        : "FaCode",
    description,
    descriptionContentRows: descRows ?? (description ? [{ rowLayout: "100", columns: [{ blocks: withRowBlockKeys([{ type: "text", body: description }]) }] }] : []),
    layout:
      service.layout &&
      ["image-left", "image-right", "image-below"].includes(service.layout)
        ? service.layout
        : "image-left",
    image: service.image || null,
    imageAlt: service.imageAlt != null ? String(service.imageAlt) : "",
    blocksLayout:
      service.blocksLayout &&
      ["single", "double", "triple"].includes(service.blocksLayout)
        ? service.blocksLayout
        : "single",
    blocks: withBlockKeys(loadedBlocks, service._id),
    features: Array.isArray(service.features)
      ? service.features.filter(Boolean)
      : typeof service.features === "string" && service.features
        ? service.features.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
    technologies: Array.isArray(service.technologies)
      ? service.technologies.map((t) =>
          typeof t === "string"
            ? { title: t, description: "", buttonText: "", buttonUrl: "" }
            : {
                ...(t._id && { _id: t._id }),
                title: t.title ?? "",
                description: t.description ?? "",
                buttonText: t.buttonText ?? t.button_text ?? "",
                buttonUrl: t.buttonUrl ?? t.button_url ?? "",
              },
        )
      : [],
    benefits: Array.isArray(service.benefits)
      ? service.benefits.join(", ")
      : service.benefits || "",
    process: Array.isArray(service.process)
      ? service.process.join(", ")
      : service.process || "",
    featuresHeading:
      service.featuresHeading ??
      (service.featuresHeadingMain != null || service.featuresHeadingHighlight != null
        ? [service.featuresHeadingMain, service.featuresHeadingHighlight].filter(Boolean).join(" ").trim()
        : "KEY FEATURES"),
    featuresDescription: service.featuresDescription ?? "",
    featuresImage: service.featuresImage ?? null,
    featuresImageAlt: service.featuresImageAlt != null ? String(service.featuresImageAlt) : "",
    featuresImageWidth: service.featuresImageWidth != null && Number.isFinite(Number(service.featuresImageWidth)) ? Number(service.featuresImageWidth) : null,
    featuresImageHeight: service.featuresImageHeight != null && Number.isFinite(Number(service.featuresImageHeight)) ? Number(service.featuresImageHeight) : null,
    technologiesHeading:
      service.technologiesHeading ??
      (service.technologiesHeadingMain != null || service.technologiesHeadingHighlight != null
        ? [service.technologiesHeadingMain, service.technologiesHeadingHighlight].filter(Boolean).join(" ").trim()
        : "Technologies We Use"),
    caseStudiesLayout:
      service.caseStudiesLayout &&
      ["single", "double", "triple"].includes(service.caseStudiesLayout)
        ? service.caseStudiesLayout
        : "single",
    caseStudies: Array.isArray(service.caseStudies)
      ? service.caseStudies.map((item) => ({
          title: (item.title ?? "").trim(),
          slug: (item.slug ?? "").trim(),
          image: "",
          description: "",
          blocks: [],
          blocksLayout: "single",
          buttonText: "",
          buttonUrl: "",
        }))
      : [],
    customSections: Array.isArray(service.customSections)
      ? service.customSections.map((sec) => {
          const base = {
            order: sec.order ?? 0,
            insertAfter: sec.insertAfter ?? "end",
            titleMain: sec.titleMain ?? "",
            titleHighlight: sec.titleHighlight ?? "",
            content: sec.content ?? "",
            listItems: Array.isArray(sec.listItems)
              ? sec.listItems
              : typeof sec.listItems === "string" && sec.listItems
                ? sec.listItems.split(",").map((s) => s.trim()).filter(Boolean)
              : [],
            imageUrl: sec.imageUrl ?? "",
            imagePublicId: sec.imagePublicId ?? "",
            imageAlt: sec.imageAlt ?? "",
            linkUrl: sec.linkUrl ?? "",
            linkText: sec.linkText ?? "",
          };
          if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
            return {
              ...base,
              contentRows: sec.contentRows.map((row) => ({
                rowLayout: row.rowLayout && ["100", "50/50", "33/66", "66/33", "33/33/33", "25/50/25"].includes(row.rowLayout) ? row.rowLayout : "100",
                columns: normalizeRowColumns(
                  (row.columns || []).map((col) => ({
                    blocks: (col.blocks || []).map((b) => {
                      const block = {
                        type: b.type === "image" ? "image" : "text",
                        image: b.type === "image" && b.image ? b.image : null,
                        imageAlt: b.type === "image" && b.imageAlt != null ? String(b.imageAlt) : "",
                        body: b.type === "text" && b.body != null ? String(b.body) : "",
                      };
                      if (b.type === "image") {
                        const w = b.imageWidth != null ? Number(b.imageWidth) : null;
                        const h = b.imageHeight != null ? Number(b.imageHeight) : null;
                        block.imageWidth = (w > 0 && !Number.isNaN(w)) ? w : null;
                        block.imageHeight = (h > 0 && !Number.isNaN(h)) ? h : null;
                      }
                      return block;
                    }),
                  }))
                ),
              })),
            };
          }
          return base;
        })
      : [],
    faq: Array.isArray(service.faq)
      ? service.faq.map((item) => ({
          question: item.question ?? "",
          answer: item.answer ?? "",
        }))
      : [],
  };
}
