/**
 * Manage accounts API – superadmin only: list, create (with OTP), update (with OTP), delete.
 * Used by SettingsSection/ManageAccounts.jsx.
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
 * Get all admins (superadmin only).
 * @returns {Promise<{ success: boolean, data?: Array, count?: number, message?: string }>}
 */
export const getAllAdmins = async () => {
  const response = await fetch(`${BASE_URL}/admin`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch admins");
  }
  return data;
};

/**
 * Create admin step 1: send OTP to new admin email (superadmin only).
 * @param {object} payload - { email, password, confirmPassword }
 * @returns {Promise<{ success: boolean, data?: { requestId: string }, message?: string }>}
 */
export const registerAdmin = async (payload) => {
  const response = await fetch(`${BASE_URL}/admin/register`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to register admin");
  }
  return data;
};

/**
 * Create admin step 2: verify OTP and complete registration (superadmin only).
 * @param {string} requestId - From step 1
 * @param {string} otp - 6-digit code
 * @returns {Promise<{ success: boolean, data?: object, message?: string }>}
 */
export const verifyAdminRegistrationOtp = async (requestId, otp) => {
  const response = await fetch(`${BASE_URL}/admin/register/verify-otp`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ requestId, otp }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to verify OTP");
  }
  return data;
};

/**
 * Update admin step 1: request update (sends OTP to admin email).
 * @param {string} id - Admin ID
 * @param {object} updateData - { email?, password?, confirmPassword?, isActive? }
 * @returns {Promise<{ success: boolean, data?: { requestId: string }, message?: string }>}
 */
export const startAdminUpdate = async (id, updateData) => {
  const response = await fetch(`${BASE_URL}/admin/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(updateData),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to start update");
  }
  return data;
};

/**
 * Update admin step 2: verify OTP and apply changes.
 * @param {string} id - Admin ID
 * @param {string} requestId - From step 1
 * @param {string} otp - 6-digit code
 * @returns {Promise<{ success: boolean, data?: object, message?: string }>}
 */
export const verifyAdminUpdateOtp = async (id, requestId, otp) => {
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
};

/**
 * Delete admin (superadmin only; cannot delete superadmin).
 * @param {string} id - Admin ID
 * @returns {Promise<{ success: boolean, message?: string }>}
 */
export const deleteAdmin = async (id) => {
  const response = await fetch(`${BASE_URL}/admin/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to delete admin");
  }
  return data;
};
