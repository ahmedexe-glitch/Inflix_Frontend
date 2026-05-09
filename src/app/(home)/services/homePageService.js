
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getHero = async () => {
  try {
    const response = await fetch(`${BASE_URL}/hero`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) throw new Error("Failed to fetch hero");
    return await response.json();
  } catch (error) {
    console.error("Error fetching hero:", error);
    throw error;
  }
};

export const getHomePageCustomSections = async () => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) return [];
    const json = await response.json();
    return json?.data?.customSections ?? [];
  } catch (error) {
    console.error("Error fetching home page custom sections:", error);
    return [];
  }
};

/** Home page FAQ (shown after hero, above footer). Returns { faq, faqSectionConfig }. */
export const getHomePageFaq = async () => {
  try {
    const response = await fetch(`${BASE_URL}/home-page-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) return { faq: [], faqSectionConfig: {} };
    const json = await response.json();
    const d = json?.data ?? {};
    const faq = Array.isArray(d.faq) ? d.faq : [];
    const faqSectionConfig =
      d.faqSectionConfig && typeof d.faqSectionConfig === "object"
        ? d.faqSectionConfig
        : { sectionTitle: "FAQ", sectionSubtitle: "Frequently Asked Questions" };
    return { faq, faqSectionConfig };
  } catch (error) {
    console.error("Error fetching home page FAQ:", error);
    return { faq: [], faqSectionConfig: {} };
  }
};
