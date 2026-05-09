/**
 * Admin Home section API service – CRUD for hero, cards, testimonials, custom sections.
 * Used by HomeSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

// ============ HERO ============
export const getHero = async () => {
  try {
    const response = await fetch(`${BASE_URL}/hero`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch hero");
    const json = await response.json();
    const heroes = json?.data ?? [];
    return Array.isArray(heroes) ? heroes : [];
  } catch (error) {
    console.error("Error fetching hero:", error);
    throw error;
  }
};

export const createHero = async (heroData, imageFile = null) => {
  try {
    const formData = new FormData();
    formData.append("subtitle", heroData.subtitle ?? "");
    formData.append("title", heroData.title ?? "");
    formData.append("description", heroData.description ?? "");
    formData.append("buttonText", heroData.buttonText ?? "");
    formData.append("buttonUrl", heroData.buttonUrl ?? "");
    formData.append("imageAlt", heroData.imageAlt ?? "");
    formData.append("imageWidth", heroData.imageWidth !== "" && heroData.imageWidth != null ? String(heroData.imageWidth) : "");
    formData.append("imageHeight", heroData.imageHeight !== "" && heroData.imageHeight != null ? String(heroData.imageHeight) : "");
    if (imageFile) formData.append("image", imageFile);
    const response = await fetch(`${BASE_URL}/hero`, { method: "POST", body: formData });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json?.message || "Failed to create hero");
    return json;
  } catch (error) {
    console.error("Error creating hero:", error);
    throw error;
  }
};

export const updateHero = async (id, heroData, imageFile = null) => {
  try {
    if (!id) throw new Error("Hero ID is required to update");
    const formData = new FormData();
    formData.append("subtitle", heroData.subtitle ?? "");
    formData.append("title", heroData.title ?? "");
    formData.append("description", heroData.description ?? "");
    formData.append("buttonText", heroData.buttonText ?? "");
    formData.append("buttonUrl", heroData.buttonUrl ?? "");
    formData.append("imageAlt", heroData.imageAlt ?? "");
    formData.append("imageWidth", heroData.imageWidth !== "" && heroData.imageWidth != null ? String(heroData.imageWidth) : "");
    formData.append("imageHeight", heroData.imageHeight !== "" && heroData.imageHeight != null ? String(heroData.imageHeight) : "");
    if (imageFile) formData.append("image", imageFile);
    const response = await fetch(`${BASE_URL}/hero/${id}`, { method: "PUT", body: formData });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json?.message || "Failed to update hero");
    return json;
  } catch (error) {
    console.error("Error updating hero:", error);
    throw error;
  }
};

export const deleteHero = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/hero/${id}`, { method: "DELETE", headers: { "Content-Type": "application/json" } });
    if (!response.ok) throw new Error("Failed to delete hero");
    return await response.json();
  } catch (error) {
    console.error("Error deleting hero:", error);
    throw error;
  }
};

// ============ CARDS ============
export const getCards = async () => {
  try {
    const response = await fetch(`${BASE_URL}/cards`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch cards");
    }
    const json = await response.json();
    const cards = json?.data?.cards ?? [];
    return Array.isArray(cards) ? cards : [];
  } catch (error) {
    console.error("Error fetching cards:", error);
    throw error;
  }
};

export const replaceCards = async (cardsArray) => {
  try {
    const response = await fetch(`${BASE_URL}/cards`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cards: cardsArray }),
    });
    if (!response.ok) throw new Error("Failed to replace cards");
    return await response.json();
  } catch (error) {
    console.error("Error replacing cards:", error);
    throw error;
  }
};

export const createCard = async (cardData) => {
  try {
    const payload = { title: cardData.title, description: cardData.description, icon: cardData.icon || "MdVerifiedUser", url: cardData.url || "" };
    const response = await fetch(`${BASE_URL}/cards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create card");
    return await response.json();
  } catch (error) {
    console.error("Error creating card:", error);
    throw error;
  }
};

export const updateCard = async (id, cardData) => {
  try {
    const payload = { title: cardData.title, description: cardData.description, icon: cardData.icon, url: cardData.url ?? "" };
    const response = await fetch(`${BASE_URL}/cards/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update card");
    return await response.json();
  } catch (error) {
    console.error("Error updating card:", error);
    throw error;
  }
};

export const deleteCard = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/cards/${id}`, { method: "DELETE", headers: { "Content-Type": "application/json" } });
    if (!response.ok) throw new Error("Failed to delete card");
    return await response.json();
  } catch (error) {
    console.error("Error deleting card:", error);
    throw error;
  }
};

// ============ TESTIMONIALS ============
export const getTestimonials = async () => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch testimonials");
    return await response.json();
  } catch (error) {
    console.error("Error fetching testimonials:", error);
    throw error;
  }
};

export const createTestimonial = async (formData) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials`, { method: "POST", body: formData });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to create testimonial");
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating testimonial:", error);
    throw error;
  }
};

export const updateTestimonial = async (id, formData) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/${id}`, { method: "PUT", body: formData });
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Failed to update testimonial");
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating testimonial:", error);
    throw error;
  }
};

export const deleteTestimonial = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/${id}`, { method: "DELETE", headers: { "Content-Type": "application/json" } });
    if (!response.ok) throw new Error("Failed to delete testimonial");
    return await response.json();
  } catch (error) {
    console.error("Error deleting testimonial:", error);
    throw error;
  }
};

export const getTestimonialsSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching testimonials section config:", error);
    return null;
  }
};

export const updateTestimonialsSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/testimonials/section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionSubtitle: data.sectionSubtitle ?? "",
        sectionTitle: data.sectionTitle ?? "",
        sectionDescription: data.sectionDescription ?? "",
      }),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json?.message || "Failed to update testimonials section config");
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating testimonials section config:", error);
    throw error;
  }
};

// ============ HOME PAGE CUSTOM COLUMN SECTIONS ============
export const getHomePageCustomColumnSections = async () => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    return json?.data?.customColumnSections ?? [];
  } catch (error) {
    console.error("Error fetching home page custom column sections:", error);
    return [];
  }
};

export const updateHomePageCustomColumnSections = async (customColumnSections) => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customColumnSections: customColumnSections ?? [] }),
    });
    if (!response.ok) throw new Error("Failed to update home page custom column sections");
    const json = await response.json();
    return json?.data?.customColumnSections ?? [];
  } catch (error) {
    console.error("Error updating home page custom column sections:", error);
    throw error;
  }
};

// ============ HOME PAGE CUSTOM SECTIONS ============
export const getHomePageCustomSections = async () => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return [];
    const json = await response.json();
    return json?.data?.customSections ?? [];
  } catch (error) {
    console.error("Error fetching home page custom sections:", error);
    return [];
  }
};

export const updateHomePageCustomSections = async (customSections) => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customSections: customSections ?? [] }),
    });
    if (!response.ok) throw new Error("Failed to update home page custom sections");
    const json = await response.json();
    return json?.data?.customSections ?? [];
  } catch (error) {
    console.error("Error updating home page custom sections:", error);
    throw error;
  }
};

// ============ HOME PAGE CONFIG (full: customSections + faq) ============
/** GET full home page config. Backend should return { data: { customSections, faq, faqSectionConfig } }. */
export const getHomePageConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return { customSections: [], faq: [], faqSectionConfig: {} };
    const json = await response.json();
    const d = json?.data ?? {};
    return {
      customSections: d.customSections ?? [],
      faq: Array.isArray(d.faq) ? d.faq : [],
      faqSectionConfig: d.faqSectionConfig && typeof d.faqSectionConfig === "object"
        ? d.faqSectionConfig
        : { sectionTitle: "FAQ", sectionSubtitle: "Frequently Asked Questions" },
    };
  } catch (error) {
    console.error("Error fetching home page config:", error);
    return { customSections: [], faq: [], faqSectionConfig: {} };
  }
};

/** PUT full home page config. Backend should accept { customSections, faq, faqSectionConfig } and merge or replace. */
export const updateHomePageConfig = async (payload) => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customSections: payload.customSections ?? [],
        faq: payload.faq ?? [],
        faqSectionConfig: payload.faqSectionConfig ?? {},
      }),
    });
    if (!response.ok) throw new Error("Failed to update home page config");
    const json = await response.json();
    return json?.data ?? {};
  } catch (error) {
    console.error("Error updating home page config:", error);
    throw error;
  }
};

// ============ FORM SECTION CONFIG ============
export const getFormSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/form-section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching form section config:", error);
    return null;
  }
};

export const updateFormSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/form-section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        heading: data.heading ?? "",
        headingLine2: data.headingLine2 ?? "",
        description: data.description ?? "",
        tagline: data.tagline ?? "",
        formBenefits: Array.isArray(data.formBenefits) ? data.formBenefits : [],
        contactAddress: data.contactAddress ?? "",
        contactEmail: data.contactEmail ?? "",
        contactPhone: data.contactPhone ?? "",
        formHeading: data.formHeading ?? "",
      }),
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json?.message || "Failed to update form section config");
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating form section config:", error);
    throw error;
  }
};

// ============ HEALTH CHECK ============
export const healthCheck = async () => {
  try {
    const response = await fetch(`${BASE_URL}/health`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Health check failed");
    return await response.json();
  } catch (error) {
    console.error("Error health check:", error);
    throw error;
  }
};
