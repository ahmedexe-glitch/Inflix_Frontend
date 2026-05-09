/**
 * Projects API – user side (read only). Used by ProjectsMarquee (TechLogoLoop).
 * Admin CRUD/config: @/app/admin/sections/ProjectsSection/services/projectsSectionService
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getProjects = async () => {
  try {
    const response = await fetch(`${BASE_URL}/projects`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch projects");
    }
    const json = await response.json();
    const projects = json?.data ?? [];
    return Array.isArray(projects) ? projects : [];
  } catch (error) {
    console.error("Error fetching projects:", error);
    throw error;
  }
};

export const getProjectsSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/projects/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) throw new Error("Failed to fetch section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching projects section config:", error);
    throw error;
  }
};
