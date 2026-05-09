/**
 * Portfolio page API service – user side (read only).
 * Used by app/portfolio/page.js and app/portfolio/components/PortfolioClient.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getPortfolio = async () => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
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

export const getPortfolioSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/portfolio/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error("Failed to fetch portfolio section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching portfolio section config:", error);
    throw error;
  }
};
