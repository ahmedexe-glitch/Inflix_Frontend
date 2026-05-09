/**
 * Admin Navbar section API service – CRUD for navbar config.
 * Used by NavbarSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

function buildNavbarFormData(data, logoFile = null) {
  const formData = new FormData();
  formData.append("logoAlt", data.logoAlt || "");
  formData.append("logoHref", data.logoHref || "/");
  formData.append("links", JSON.stringify(data.links || []));
  formData.append("buttons", JSON.stringify(data.buttons || []));
  formData.append("mobileDrawerTagline", data.mobileDrawerTagline || "");
  formData.append("mobileDrawerEmail", data.mobileDrawerEmail || "");
  if (logoFile) formData.append("logoImage", logoFile);
  return formData;
}

export const getNavbar = async () => {
  try {
    const response = await fetch(`${BASE_URL}/navbar`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch navbar data");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching navbar:", error);
    throw error;
  }
};

export const getNavbarPublic = async () => {
  try {
    const response = await fetch(`${BASE_URL}/navbar/public`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch navbar");
    return await response.json();
  } catch (error) {
    console.error("Error fetching navbar public:", error);
    throw error;
  }
};

export const getNavbarById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/navbar/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch navbar");
    return await response.json();
  } catch (error) {
    console.error("Error fetching navbar by ID:", error);
    throw error;
  }
};

export const createNavbar = async (data, logoFile = null) => {
  try {
    if (logoFile) {
      const formData = buildNavbarFormData(data, logoFile);
      const response = await fetch(`${BASE_URL}/navbar`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to create navbar");
      return await response.json();
    }
    const payload = {
      logoImage: data.logoImage || "",
      logoAlt: data.logoAlt || "",
      logoHref: data.logoHref || "/",
      links: data.links || [],
      buttons: data.buttons || [],
      mobileDrawerTagline: data.mobileDrawerTagline || "",
      mobileDrawerEmail: data.mobileDrawerEmail || "",
    };
    const response = await fetch(`${BASE_URL}/navbar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create navbar");
    return await response.json();
  } catch (error) {
    console.error("Error creating navbar:", error);
    throw error;
  }
};

export const updateNavbar = async (id, data, logoFile = null) => {
  try {
    if (logoFile) {
      const formData = buildNavbarFormData(data, logoFile);
      const response = await fetch(`${BASE_URL}/navbar/${id}`, {
        method: "PUT",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to update navbar");
      return await response.json();
    }
    const payload = {
      logoImage: data.logoImage,
      logoAlt: data.logoAlt || "",
      logoHref: data.logoHref || "/",
      links: data.links || [],
      buttons: data.buttons || [],
      mobileDrawerTagline: data.mobileDrawerTagline || "",
      mobileDrawerEmail: data.mobileDrawerEmail || "",
    };
    const response = await fetch(`${BASE_URL}/navbar/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update navbar");
    return await response.json();
  } catch (error) {
    console.error("Error updating navbar:", error);
    throw error;
  }
};

export const deleteNavbar = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/navbar/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete navbar");
    return await response.json();
  } catch (error) {
    console.error("Error deleting navbar:", error);
    throw error;
  }
};
