
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getAbout = async () => {
  try {
    const response = await fetch(`${BASE_URL}/about`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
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

export const getAboutById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/about/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch about data");
    return await response.json();
  } catch (error) {
    console.error("Error fetching about by ID:", error);
    throw error;
  }
};

export const createAbout = async (aboutData, section1Image = null, section2Image = null, customSections = null) => {
  try {
    const formData = new FormData();
    formData.append("heroTitle", aboutData.heroTitle);
    formData.append("heroDescription", aboutData.heroDescription);
    formData.append("heroBtnText", aboutData.heroBtnText ?? "");
    formData.append("heroBtnUrl", aboutData.heroBtnUrl ?? "");
    formData.append("aboutTitle", aboutData.aboutTitle);
    formData.append("aboutDescription", aboutData.aboutDescription);
    formData.append("missionTitle", aboutData.missionTitle);
    formData.append("missionDescription", aboutData.missionDescription);
    formData.append("missionCards", JSON.stringify(aboutData.missionCards || []));
    if (Array.isArray(customSections)) {
      formData.append("customSections", JSON.stringify(customSections));
    }

    if (section1Image) {
      formData.append("section1Image", section1Image);
    }

    if (section2Image) {
      formData.append("section2Image", section2Image);
    }

    const response = await fetch(`${BASE_URL}/about`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      let message = "Failed to create about data";
      try {
        const errorData = await response.json();
        if (errorData?.message) message = errorData.message;
      } catch {
        // Ignore JSON parse error and keep fallback message.
      }
      throw new Error(message);
    }
    return await response.json();
  } catch (error) {
    console.error("Error creating about:", error);
    throw error;
  }
};

export const updateAbout = async (
  id,
  aboutData,
  section1Image = null,
  section2Image = null,
  customSections = null,
  imageActions = {},
) => {
  try {
    const formData = new FormData();
    formData.append("heroTitle", aboutData.heroTitle);
    formData.append("heroDescription", aboutData.heroDescription);
    formData.append("heroBtnText", aboutData.heroBtnText ?? "");
    formData.append("heroBtnUrl", aboutData.heroBtnUrl ?? "");
    formData.append("aboutTitle", aboutData.aboutTitle);
    formData.append("aboutDescription", aboutData.aboutDescription);
    formData.append("missionTitle", aboutData.missionTitle);
    formData.append("missionDescription", aboutData.missionDescription);
    formData.append("missionCards", JSON.stringify(aboutData.missionCards || []));
    if (Array.isArray(customSections)) {
      formData.append("customSections", JSON.stringify(customSections));
    }
    if (imageActions?.removeSection1Image) {
      formData.append("removeSection1Image", "true");
    }
    if (imageActions?.removeSection2Image) {
      formData.append("removeSection2Image", "true");
    }

    if (section1Image) {
      formData.append("section1Image", section1Image);
    }

    if (section2Image) {
      formData.append("section2Image", section2Image);
    }

    const response = await fetch(`${BASE_URL}/about/${id}`, {
      method: "PUT",
      body: formData,
    });
    if (!response.ok) {
      let message = "Failed to update about data";
      try {
        const errorData = await response.json();
        if (errorData?.message) message = errorData.message;
      } catch {
        // Ignore JSON parse error and keep fallback message.
      }
      throw new Error(message);
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating about:", error);
    throw error;
  }
};

export const deleteAbout = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/about/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) throw new Error("Failed to delete about data");
    return await response.json();
  } catch (error) {
    console.error("Error deleting about:", error);
    throw error;
  }
};
