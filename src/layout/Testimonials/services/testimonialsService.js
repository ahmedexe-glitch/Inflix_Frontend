/**
 * Testimonials section API service – user side (read only).
 * Used by layout/Testimonials/Testimonials.jsx.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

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
