/**
 * Cards section API service – user side (read only).
 * Used by layout/Cards/CardsSection.jsx.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getCards = async () => {
  try {
    const response = await fetch(`${BASE_URL}/cards`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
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
