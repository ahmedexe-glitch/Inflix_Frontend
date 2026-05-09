/**
 * Admin Projects section API – used by ProjectsSection.jsx only.
 * User-side: layout/ProjectsMarquee/services/projectsMarqueeService.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getProjects = async () => {
  try {
    const response = await fetch(`${BASE_URL}/projects`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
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

export const createProject = async (formData) => {
  try {
    const response = await fetch(`${BASE_URL}/projects`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || "Failed to create project");
    }
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error creating project:", error);
    throw error;
  }
};

export const updateProject = async (id, formData) => {
  try {
    const response = await fetch(`${BASE_URL}/projects/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || "Failed to update project");
    }
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating project:", error);
    throw error;
  }
};

export const deleteProject = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/projects/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete project");
    return await response.json();
  } catch (error) {
    console.error("Error deleting project:", error);
    throw error;
  }
};

export const getProjectsSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/projects/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching projects section config:", error);
    throw error;
  }
};

export const updateProjectsSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/projects/section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionSubtitle: data.sectionSubtitle ?? "",
        sectionTitle: data.sectionTitle ?? "",
        sectionDescription: data.sectionDescription ?? "",
      }),
    });
    if (!response.ok) throw new Error("Failed to update section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating projects section config:", error);
    throw error;
  }
};
