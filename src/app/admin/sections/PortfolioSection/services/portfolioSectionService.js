/**
 * Admin Portfolio section API service – CRUD for portfolio and section config.
 * Used by PortfolioSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getPortfolio = async () => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch portfolio data");
    }
    const json = await response.json();
    const portfolios = json?.data ?? [];
    return Array.isArray(portfolios) ? portfolios : [];
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    throw error;
  }
};

export const getPortfolioById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch portfolio item");
    return await response.json();
  } catch (error) {
    console.error("Error fetching portfolio by ID:", error);
    throw error;
  }
};

export const createPortfolio = async (portfolioData) => {
  try {
    const payload = {
      title: portfolioData.title || "",
      tag: portfolioData.tag || "",
      url: portfolioData.url || "",
      icon: portfolioData.icon || "",
      iconAlt: portfolioData.iconAlt ?? "",
      iconWidth: portfolioData.iconWidth != null && portfolioData.iconWidth !== "" ? Number(portfolioData.iconWidth) : null,
      iconHeight: portfolioData.iconHeight != null && portfolioData.iconHeight !== "" ? Number(portfolioData.iconHeight) : null,
    };
    const response = await fetch(`${BASE_URL}/portfolio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create portfolio item");
    return await response.json();
  } catch (error) {
    console.error("Error creating portfolio:", error);
    throw error;
  }
};

export const updatePortfolio = async (id, portfolioData) => {
  try {
    const payload = {
      title: portfolioData.title,
      tag: portfolioData.tag,
      url: portfolioData.url || "",
      icon: portfolioData.icon || "",
      iconAlt: portfolioData.iconAlt ?? "",
      iconWidth: portfolioData.iconWidth != null && portfolioData.iconWidth !== "" ? Number(portfolioData.iconWidth) : null,
      iconHeight: portfolioData.iconHeight != null && portfolioData.iconHeight !== "" ? Number(portfolioData.iconHeight) : null,
    };
    const response = await fetch(`${BASE_URL}/portfolio/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update portfolio item");
    return await response.json();
  } catch (error) {
    console.error("Error updating portfolio:", error);
    throw error;
  }
};

export const deletePortfolio = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete portfolio item");
    return await response.json();
  } catch (error) {
    console.error("Error deleting portfolio:", error);
    throw error;
  }
};

export const getPortfolioSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch portfolio section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching portfolio section config:", error);
    throw error;
  }
};

export const updatePortfolioSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio/section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        heroTitle: data.heroTitle ?? "",
        heroHighlight: data.heroHighlight ?? "",
        heroDescription: data.heroDescription ?? "",
      }),
    });
    if (!response.ok) throw new Error("Failed to update portfolio section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating portfolio section config:", error);
    throw error;
  }
};
