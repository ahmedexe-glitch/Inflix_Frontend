/**
 * Form section content API – used by FormSection.jsx (public read-only).
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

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
