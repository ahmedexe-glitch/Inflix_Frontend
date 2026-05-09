/**
 * Admin Footer section API service – CRUD for footer content.
 * Used by FooterSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

function buildFooterFormData(footerData, logoFile = null, linkImageFile = null, linkImageIndex = null) {
  const formData = new FormData();
  formData.append("logoText", footerData.logoText || "");
  formData.append("description", footerData.description || "");
  formData.append("logoImageAlt", footerData.logoImageAlt ?? "");
  if (footerData.logoImageWidth != null && footerData.logoImageWidth !== "") formData.append("logoImageWidth", String(footerData.logoImageWidth));
  if (footerData.logoImageHeight != null && footerData.logoImageHeight !== "") formData.append("logoImageHeight", String(footerData.logoImageHeight));
  formData.append("usefulLinks", JSON.stringify(footerData.usefulLinks || []));
  formData.append("ourServices", JSON.stringify(footerData.ourServices || []));
  formData.append("otherLinks", JSON.stringify(footerData.otherLinks || []));
  formData.append("phone", footerData.phone || "");
  formData.append("emails", JSON.stringify(footerData.emails || []));
  formData.append("copyright", footerData.copyright || "");
  formData.append("socialIcons", JSON.stringify(footerData.socialIcons || []));
  formData.append("termsAndConditions", footerData.termsAndConditions ?? "");
  formData.append("privacyPolicy", footerData.privacyPolicy ?? "");
  if (logoFile) formData.append("logoImage", logoFile);
  if (linkImageFile != null) formData.append("linkImage", linkImageFile);
  if (linkImageIndex != null && linkImageIndex !== "") formData.append("linkImageIndex", String(linkImageIndex));
  return formData;
}

export const getFooter = async () => {
  try {
    const response = await fetch(`${BASE_URL}/footer`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch footer data");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching footer:", error);
    throw error;
  }
};

export const getFooterById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/footer/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch footer data");
    return await response.json();
  } catch (error) {
    console.error("Error fetching footer by ID:", error);
    throw error;
  }
};

export const createFooter = async (footerData, logoFile = null, linkImageFile = null, linkImageIndex = null) => {
  try {
    if (logoFile || linkImageFile != null) {
      const formData = buildFooterFormData(footerData, logoFile, linkImageFile, linkImageIndex);
      const response = await fetch(`${BASE_URL}/footer`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to create footer");
      return await response.json();
    }
    const payload = {
      logoText: footerData.logoText || "",
      logoImage: footerData.logoImage || "",
      logoImageAlt: footerData.logoImageAlt ?? "",
      logoImageWidth: footerData.logoImageWidth != null && footerData.logoImageWidth !== "" ? footerData.logoImageWidth : null,
      logoImageHeight: footerData.logoImageHeight != null && footerData.logoImageHeight !== "" ? footerData.logoImageHeight : null,
      description: footerData.description || "",
      usefulLinks: footerData.usefulLinks || [],
      ourServices: footerData.ourServices || [],
      otherLinks: footerData.otherLinks || [],
      phone: footerData.phone || "",
      emails: footerData.emails || [],
      copyright: footerData.copyright || "",
      socialIcons: footerData.socialIcons || [],
    };
    const response = await fetch(`${BASE_URL}/footer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create footer");
    return await response.json();
  } catch (error) {
    console.error("Error creating footer:", error);
    throw error;
  }
};

export const updateFooter = async (id, footerData, logoFile = null, linkImageFile = null, linkImageIndex = null) => {
  try {
    if (logoFile || linkImageFile != null) {
      const formData = buildFooterFormData(footerData, logoFile, linkImageFile, linkImageIndex);
      const response = await fetch(`${BASE_URL}/footer/${id}`, {
        method: "PUT",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to update footer");
      return await response.json();
    }
    const payload = {
      logoText: footerData.logoText || "",
      logoImage: footerData.logoImage || "",
      logoImageAlt: footerData.logoImageAlt ?? "",
      logoImageWidth: footerData.logoImageWidth != null && footerData.logoImageWidth !== "" ? footerData.logoImageWidth : null,
      logoImageHeight: footerData.logoImageHeight != null && footerData.logoImageHeight !== "" ? footerData.logoImageHeight : null,
      description: footerData.description || "",
      usefulLinks: footerData.usefulLinks || [],
      ourServices: footerData.ourServices || [],
      otherLinks: footerData.otherLinks || [],
      phone: footerData.phone || "",
      emails: footerData.emails || [],
      copyright: footerData.copyright || "",
      socialIcons: footerData.socialIcons || [],
      termsAndConditions: footerData.termsAndConditions ?? "",
      privacyPolicy: footerData.privacyPolicy ?? "",
    };
    const response = await fetch(`${BASE_URL}/footer/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update footer");
    return await response.json();
  } catch (error) {
    console.error("Error updating footer:", error);
    throw error;
  }
};

export const deleteFooter = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/footer/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) throw new Error("Failed to delete footer");
    return await response.json();
  } catch (error) {
    console.error("Error deleting footer:", error);
    throw error;
  }
};
