/**
 * Admin Scripts section API – get and update third-party scripts (Ahrefs, GSC, Semrush, custom).
 * Backend should expose GET /scripts and PUT /scripts.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/**
 * Get saved scripts config.
 * @returns {Promise<{ success: boolean, data: { scripts: Array<{ id: string, name: string, type: 'url'|'inline', value: string, position: 'head'|'body', enabled: boolean }> } }>}
 */
export const getScripts = async () => {
  try {
    const response = await fetch(`${BASE_URL}/scripts`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) {
        return { success: true, data: { scripts: [] } };
      }
      throw new Error("Failed to fetch scripts");
    }
    return await response.json();
  } catch (error) {
    if (error?.message?.includes("fetch")) {
      return { success: true, data: { scripts: [] } };
    }
    console.error("Error fetching scripts:", error);
    throw error;
  }
};

/**
 * Update scripts config.
 * @param {{ scripts: Array<{ id: string, name: string, type: 'url'|'inline', value: string, position: 'head'|'body', enabled: boolean }> }} payload
 */
export const updateScripts = async (payload) => {
  try {
    const response = await fetch(`${BASE_URL}/scripts`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || "Failed to update scripts");
    }
    return await response.json();
  } catch (error) {
    console.error("Error updating scripts:", error);
    throw error;
  }
};
