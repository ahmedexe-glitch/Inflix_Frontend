/**
 * Admin Services section API – CRUD and config updates.
 * Used by admin ServicesSection.jsx only.
 * Read APIs are re-used from user-side ourServicesService.
 */
import {
  getServices,
  getServicesSectionConfig,
  getDigitalServicesPageConfig,
} from "@/layout/OurServices/services/ourServicesService";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

// Re-export read APIs (admin loads data via same endpoints as user)
export { getServices, getServicesSectionConfig, getDigitalServicesPageConfig };

// Upload block image for service detail (like blog)
export const uploadBlockImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(`${BASE_URL}/services/upload-image`, {
    method: "POST",
    body: formData,
  });
  const json = await response.json();
  if (!json.success) throw new Error(json.message || "Upload failed");
  return { url: json.url, publicId: json.publicId };
};

function stripBlockKeys(blocks) {
  return (blocks || []).map(({ _key, ...rest }) => rest);
}

function stripContentRowsKeys(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => ({
    rowLayout: row.rowLayout || "100",
    columns: (row.columns || []).map((col) => ({
      blocks: (col.blocks || []).map(({ _key, ...rest }) => rest),
    })),
  }));
}

// ============ SERVICE CRUD (admin only) ============
export const createService = async (serviceData) => {
  try {
    const payload = {
      slug: serviceData.slug || "",
      title: serviceData.title || "",
      navbarLabel: serviceData.navbarLabel != null ? String(serviceData.navbarLabel).trim() : "",
      tagline: serviceData.tagline || "",
      icon: serviceData.icon && String(serviceData.icon).trim() ? String(serviceData.icon).trim() : "FaCode",
      description: serviceData.description || "",
      fullDescription: serviceData.fullDescription ?? serviceData.description ?? "",
      descriptionContentRows: stripContentRowsKeys(serviceData.descriptionContentRows),
      image: serviceData.image ?? null,
      imageAlt: serviceData.imageAlt ?? "",
      layout: serviceData.layout ?? "image-left",
      blocksLayout: serviceData.blocksLayout ?? "single",
      blocks: Array.isArray(serviceData.blocks) ? stripBlockKeys(serviceData.blocks) : [],
      features: serviceData.features || [],
      technologies: serviceData.technologies || [],
      benefits: serviceData.benefits || [],
      process: serviceData.process || [],
      featuresHeading: serviceData.featuresHeading ?? "KEY FEATURES",
      featuresDescription: serviceData.featuresDescription ?? "",
      featuresImage: serviceData.featuresImage ?? null,
      featuresImageAlt: serviceData.featuresImageAlt ?? "",
      featuresImageWidth: serviceData.featuresImageWidth ?? null,
      featuresImageHeight: serviceData.featuresImageHeight ?? null,
      technologiesHeading: serviceData.technologiesHeading ?? "Technologies We Use",
      technologiesHeadingMain: serviceData.technologiesHeadingMain ?? "Technologies",
      technologiesHeadingHighlight: serviceData.technologiesHeadingHighlight ?? "We Use",
      caseStudiesLayout: ["single", "double", "triple"].includes(serviceData.caseStudiesLayout) ? serviceData.caseStudiesLayout : "single",
      caseStudies: Array.isArray(serviceData.caseStudies) ? serviceData.caseStudies : [],
      customSections: serviceData.customSections ?? [],
      faq: Array.isArray(serviceData.faq) ? serviceData.faq : [],
    };
    const response = await fetch(`${BASE_URL}/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create service");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error creating service:", error);
    throw error;
  }
};

export const updateService = async (id, serviceData) => {
  try {
    const payload = {
      __v: serviceData.__v != null ? serviceData.__v : 0,
      slug: serviceData.slug,
      title: serviceData.title,
      navbarLabel: serviceData.navbarLabel != null ? String(serviceData.navbarLabel).trim() : "",
      tagline: serviceData.tagline,
      icon: serviceData.icon && String(serviceData.icon).trim() ? String(serviceData.icon).trim() : "FaCode",
      description: serviceData.description,
      fullDescription: serviceData.fullDescription ?? serviceData.description,
      descriptionContentRows: stripContentRowsKeys(serviceData.descriptionContentRows),
      image: serviceData.image ?? null,
      imageAlt: serviceData.imageAlt ?? "",
      layout: serviceData.layout ?? "image-left",
      blocksLayout: serviceData.blocksLayout ?? "single",
      blocks: Array.isArray(serviceData.blocks) ? stripBlockKeys(serviceData.blocks) : [],
      features: serviceData.features,
      technologies: serviceData.technologies,
      benefits: serviceData.benefits,
      process: serviceData.process,
      featuresHeading: serviceData.featuresHeading,
      featuresDescription: serviceData.featuresDescription ?? "",
      featuresImage: serviceData.featuresImage ?? null,
      featuresImageAlt: serviceData.featuresImageAlt ?? "",
      featuresImageWidth: serviceData.featuresImageWidth ?? null,
      featuresImageHeight: serviceData.featuresImageHeight ?? null,
      technologiesHeading: serviceData.technologiesHeading,
      caseStudiesLayout: ["single", "double", "triple"].includes(serviceData.caseStudiesLayout) ? serviceData.caseStudiesLayout : "single",
      caseStudies: Array.isArray(serviceData.caseStudies) ? serviceData.caseStudies : [],
      customSections: serviceData.customSections ?? [],
      faq: Array.isArray(serviceData.faq) ? serviceData.faq : [],
    };
    const response = await fetch(`${BASE_URL}/services/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(json?.message || "Failed to update service");
    }
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating service:", error);
    throw error;
  }
};

export const deleteService = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/services/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete service");
    return await response.json();
  } catch (error) {
    console.error("Error deleting service:", error);
    throw error;
  }
};

// ============ SECTION CONFIG (admin only) ============
export const updateServicesSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/services/section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionSubtitle: data.sectionSubtitle ?? "",
        sectionTitle: data.sectionTitle ?? "",
        sectionDescription: data.sectionDescription ?? "",
        sectionButton1Text: data.sectionButton1Text ?? "Contact Us",
        sectionButton1Url: data.sectionButton1Url ?? "/contact-us",
        sectionButton2Text: data.sectionButton2Text ?? "Explore More",
        sectionButton2Url: data.sectionButton2Url ?? "",
      }),
    });
    if (!response.ok) throw new Error("Failed to update section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating section config:", error);
    throw error;
  }
};

// ============ DIGITAL SERVICES PAGE CONFIG (admin only) ============
export const updateDigitalServicesPageConfig = async (formData) => {
  try {
    const response = await fetch(`${BASE_URL}/services/digital-services-page`, {
      method: "PUT",
      body: formData,
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.message || "Failed to update digital services page config");
    }
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating digital services page config:", error);
    throw error;
  }
};
