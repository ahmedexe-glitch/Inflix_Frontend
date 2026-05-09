/**
 * Admin Contact section API service – CRUD for contact page content.
 * Used by ContactSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getContact = async () => {
  try {
    const response = await fetch(`${BASE_URL}/contact`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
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

export const getContactById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/contact/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch contact data");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching contact by ID:", error);
    throw error;
  }
};

export const createContact = async (contactData) => {
  try {
    const payload = {
      sectionTitle: contactData.sectionTitle || "",
      sectionDescription: contactData.sectionDescription || "",
      offices: contactData.offices || [],
    };
    const response = await fetch(`${BASE_URL}/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create contact data");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error creating contact data:", error);
    throw error;
  }
};

export const updateContact = async (id, contactData) => {
  try {
    const payload = {
      sectionTitle: contactData.sectionTitle,
      sectionDescription: contactData.sectionDescription,
      offices: contactData.offices,
    };
    const response = await fetch(`${BASE_URL}/contact/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update contact data");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating contact data:", error);
    throw error;
  }
};

export const deleteContact = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/contact/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) throw new Error("Failed to delete contact data");
    return await response.json();
  } catch (error) {
    console.error("Error deleting contact data:", error);
    throw error;
  }
};
