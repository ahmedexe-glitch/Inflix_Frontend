/**
 * Login page API service – used by src/app/login/page.js and admin auth.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/**
 * Get stored admin token (for Authorization header)
 * @returns {string|null}
 */
export const getAdminToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("adminToken");
};

/**
 * Login admin with email and password. Returns data including JWT token.
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise} Response with admin data and token
 */
export const loginAdmin = async (email, password) => {
  try {
    const response = await fetch(`${BASE_URL}/admin/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    return data;
  } catch (error) {
    console.error("Error logging in:", error);
    throw error;
  }
};

/**
 * Verify admin JWT by calling GET /api/admin/me.
 * @returns {Promise<{ success: boolean, data?: object }>}
 */
export const verifyAdminToken = async () => {
  const token = getAdminToken();
  if (!token) return { success: false };

  try {
    const response = await fetch(`${BASE_URL}/admin/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const data = await response.json();

    if (!response.ok) {
      return { success: false, message: data.message };
    }
    return { success: true, data: data.data };
  } catch (error) {
    console.error("Error verifying admin token:", error);
    return { success: false };
  }
};
