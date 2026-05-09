import React, { useState, useEffect } from "react";
import {
  startAdminCredentialsUpdate,
  verifyAdminCredentialsOtp,
} from "./services/settingsSectionService";
import { colors } from "@/config/colorConfig";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import ManageAccounts from "./ManageAccounts";

const SETTINGS_TAB = "settings";
const MANAGE_ACCOUNTS_TAB = "manage-accounts";

function Setting({ userRole }) {
  const isSuperadmin = userRole === "superadmin";
  const [activeTab, setActiveTab] = useState(SETTINGS_TAB);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpRequestId, setOtpRequestId] = useState(null);

  // Prefill email with currently stored admin email (from login)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedEmail = localStorage.getItem("userEmail");
    if (storedEmail) {
      setEmail(storedEmail);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setLoading(true);

    try {
      // Get admin ID from localStorage
      const adminId = localStorage.getItem("adminId");
      if (!adminId) {
        setErrorMessage("Admin ID not found. Please log in again.");
        setLoading(false);
        return;
      }

      // STEP 2: If we already have an OTP request, verify the OTP
      if (otpRequestId) {
        if (!otp) {
          setErrorMessage("Please enter the OTP sent to your email.");
          setLoading(false);
          return;
        }

        const verifyResponse = await verifyAdminCredentialsOtp(
          adminId,
          otpRequestId,
          otp,
        );

        if (verifyResponse.success) {
          setSuccessMessage("Settings updated successfully!");

          // Update email in localStorage if changed
          if (email) {
            localStorage.setItem("userEmail", email);
          }

          // Clear form and OTP state
          setEmail("");
          setPassword("");
          setConfirmPassword("");
          setOtp("");
          setOtpRequestId(null);

          setTimeout(() => setSuccessMessage(""), 3000);
        } else {
          setErrorMessage(
            verifyResponse.message || "Failed to verify OTP and update settings",
          );
        }

        return;
      }

      // STEP 1: Start credentials update and send OTP
      if (!email && !password) {
        setErrorMessage("Please fill in at least email or password");
        setLoading(false);
        return;
      }

      if (password && password !== confirmPassword) {
        setErrorMessage("Passwords do not match!");
        setLoading(false);
        return;
      }

      if (password && password.length < 6) {
        setErrorMessage("Password must be at least 6 characters");
        setLoading(false);
        return;
      }

      const updateData = {};
      if (email) updateData.email = email;
      if (password) {
        updateData.password = password;
        updateData.confirmPassword = confirmPassword;
      }

      const response = await startAdminCredentialsUpdate(adminId, updateData);

      if (response.success && response.data?.requestId) {
        setOtpRequestId(response.data.requestId);
        setSuccessMessage(
          "OTP sent to your email. Please enter the code below to confirm changes.",
        );
      } else {
        setErrorMessage(response.message || "Failed to start credentials update");
      }
    } catch (err) {
      console.error("Update error:", err);
      setErrorMessage(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
      <div className="flex gap-4 mb-6 border-b" style={{ borderColor: colors.neutral[200] }}>
        <button
          type="button"
          onClick={() => setActiveTab(SETTINGS_TAB)}
          className="pb-3 px-1 font-semibold cursor-pointer border-b-2 transition-colors -mb-px"
          style={{
            color: activeTab === SETTINGS_TAB ? colors.blue[600] : colors.neutral[500],
            borderColor: activeTab === SETTINGS_TAB ? colors.blue[600] : "transparent",
          }}
        >
          Admin Settings
        </button>
        {isSuperadmin && (
          <button
            type="button"
            onClick={() => setActiveTab(MANAGE_ACCOUNTS_TAB)}
            className="pb-3 px-1 font-semibold cursor-pointer border-b-2 transition-colors -mb-px"
            style={{
              color: activeTab === MANAGE_ACCOUNTS_TAB ? colors.blue[600] : colors.neutral[500],
              borderColor: activeTab === MANAGE_ACCOUNTS_TAB ? colors.blue[600] : "transparent",
            }}
          >
            Manage accounts
          </button>
        )}
      </div>

      {activeTab === MANAGE_ACCOUNTS_TAB ? (
        <ManageAccounts />
      ) : (
        <>
      <h2 className="text-2xl font-bold mb-6 text-start">Admin Settings</h2>

      {successMessage && (
        <div className="mb-4 p-3 text-green-800 bg-green-200 rounded">
          ✓ {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-3 text-red-800 bg-red-200 rounded">
          ✗ {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-gray-700 mb-1 font-semibold">
            Email
          </label>
          <input
            type="email"
            placeholder="Enter new email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-gray-700 mb-1 font-semibold">
            New Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? (
                <MdVisibilityOff size={20} />
              ) : (
                <MdVisibility size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-gray-700 mb-1 font-semibold">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirmPassword ? (
                <MdVisibilityOff size={20} />
              ) : (
                <MdVisibility size={20} />
              )}
            </button>
          </div>
        </div>

        {/* OTP Field – visible only after step 1 */}
        {otpRequestId && (
          <div>
            <label className="block text-gray-700 mb-1 font-semibold">
              OTP Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit code sent to your email"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 bg-blue-600 text-white cursor-pointer rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
        >
          {loading
            ? "Processing..."
            : otpRequestId
              ? "Verify OTP & Update"
              : "Send OTP & Continue"}
        </button>
      </form>
        </>
      )}
    </div>
  );
}

export default Setting;
