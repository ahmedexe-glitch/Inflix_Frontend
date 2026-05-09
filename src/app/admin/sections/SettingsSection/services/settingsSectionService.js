/**
 * Admin Settings section API – update credentials with OTP.
 * Used by SettingsSection/Setting.jsx only.
 */
import { getAdminToken } from "@/app/login/services/loginApi";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

const authHeaders = () => {
  const token = getAdminToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/**
 * Step 1: Request admin credentials update (triggers OTP email).
 * @param {string} id - Admin ID
 * @param {object} updateData - Data to update (email, password, confirmPassword)
 * @returns {Promise<{success: boolean, data?: {requestId: string}, message?: string}>}
 */
export const startAdminCredentialsUpdate = async (id, updateData) => {
  try {
    const response = await fetch(`${BASE_URL}/admin/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(updateData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to start credentials update");
    }

    return data;
  } catch (error) {
    console.error("Error starting credentials update:", error);
    throw error;
  }
};

/**
 * Step 2: Verify OTP and apply pending admin credentials update.
 * @param {string} id - Admin ID
 * @param {string} requestId - OTP request id returned by step 1
 * @param {string} otp - 6 digit OTP code
 * @returns {Promise} Response with updated admin data
 */
export const verifyAdminCredentialsOtp = async (id, requestId, otp) => {
  try {
    const response = await fetch(`${BASE_URL}/admin/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ requestId, otp }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to verify OTP");
    }

    return data;
  } catch (error) {
    console.error("Error verifying OTP for credentials update:", error);
    throw error;
  }
};

