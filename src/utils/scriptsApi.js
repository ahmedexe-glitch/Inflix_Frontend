/**
 * Public scripts API – read-only, used by root layout to inject head/body scripts.
 * Cached per request. Admin updates via ScriptsSection → backend PUT /scripts.
 */
import { cache } from "react";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

const SCRIPTS_REVALIDATE_SECONDS = 300;

/**
 * Get enabled scripts for injection in layout.
 * @returns {Promise<{ success: boolean, data?: { scripts: Array<{ id: string, name: string, type: 'url'|'inline', value: string, position: 'head'|'body', enabled: boolean }> } }>}
 */
export const getScripts = cache(async () => {
  try {
    const response = await fetch(`${BASE_URL}/scripts`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: SCRIPTS_REVALIDATE_SECONDS },
    });
    if (!response.ok) return { success: false, data: { scripts: [] } };
    return await response.json();
  } catch (error) {
    console.error("Error fetching scripts for layout:", error);
    return { success: false, data: { scripts: [] } };
  }
});
