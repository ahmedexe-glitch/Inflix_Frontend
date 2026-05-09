/**
 * Contact-us page API service – user side (read contact content + form submissions).
 * Used by app/contact-us/page.js. submitInterestForm used by FormSection (digital-services).
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getContact = async () => {
  try {
    const response = await fetch(`${BASE_URL}/contact`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch contact data");
    }
    const json = await response.json();
    const contacts = json?.data ?? [];
    return Array.isArray(contacts) ? contacts : [];
  } catch (error) {
    console.error("Error fetching contact data:", error);
    throw error;
  }
};

export const submitContactForm = async (formData) => {
  try {
    const payload = {
      name: formData.name || "",
      email: formData.email || "",
      subject: formData.subject || "",
      message: formData.message || "",
    };
    const response = await fetch(`${BASE_URL}/contact/submit-form`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to submit contact form");
    }
    const json = await response.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Error submitting contact form:", error);
    throw error;
  }
};

export const submitInterestForm = async (formData) => {
  try {
    const payload = {
      interest: formData.interest || "",
      name: formData.name || "",
      email: formData.email || "",
      message: formData.message || "",
    };
    const response = await fetch(`${BASE_URL}/contact/submit-interest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to submit interest form");
    }
    const json = await response.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Error submitting interest form:", error);
    throw error;
  }
};
