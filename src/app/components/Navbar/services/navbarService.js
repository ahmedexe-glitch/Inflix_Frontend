/**
 * Public Navbar API service – fetch navbar config (read only).
 * Used by Navbar.jsx in this folder. Admin CRUD: use admin/sections/NavbarSection/services/navbarSectionService
 * Never throws: returns null when backend is unreachable or request fails.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

const FETCH_TIMEOUT_MS = 8000;
const CACHE_REVALIDATE_SECONDS = 60;

export const getNavbarConfig = async () => {
  let controller;
  try {
    controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    const response = await fetch(`${BASE_URL}/navbar/public`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: CACHE_REVALIDATE_SECONDS },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return null;
    const json = await response.json();
    return json?.data ?? null;
  } catch (err) {
    if (err?.name !== "AbortError") {
      console.error("Navbar config fetch failed (is the API running at " + BASE_URL + "?):", err?.message || err);
    }
    return null;
  }
};
