
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getAbout = async () => {
  try {
    const response = await fetch(`${BASE_URL}/about`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch about data");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching about:", error);
    throw error;
  }
};
