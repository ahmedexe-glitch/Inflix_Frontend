"use client";

import React, { useState, useEffect } from "react";
import { colors } from "@/config/colorConfig";
import {
  getAllAdmins,
  registerAdmin,
  verifyAdminRegistrationOtp,
  startAdminUpdate,
  verifyAdminUpdateOtp,
  deleteAdmin,
} from "./services/manageAccountsService";
import { MdVisibility, MdVisibilityOff, MdEdit, MdDelete, MdPersonAdd } from "react-icons/md";

export default function ManageAccounts() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createConfirmPassword, setCreateConfirmPassword] = useState("");
  const [createOtpRequestId, setCreateOtpRequestId] = useState(null);
  const [createOtp, setCreateOtp] = useState("");
  const [createShowPassword, setCreateShowPassword] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editConfirmPassword, setEditConfirmPassword] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [editOtpRequestId, setEditOtpRequestId] = useState(null);
  const [editOtp, setEditOtp] = useState("");
  const [editShowPassword, setEditShowPassword] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirm
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchAdmins = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllAdmins();
      setAdmins(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load admins");
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const clearCreateForm = () => {
    setShowCreateForm(false);
    setCreateEmail("");
    setCreatePassword("");
    setCreateConfirmPassword("");
    setCreateOtpRequestId(null);
    setCreateOtp("");
    setCreateLoading(false);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreateLoading(true);
    try {
      if (createOtpRequestId) {
        const res = await verifyAdminRegistrationOtp(createOtpRequestId, createOtp);
        if (res.success) {
          setSuccess("Admin created successfully.");
          clearCreateForm();
          fetchAdmins();
          setTimeout(() => setSuccess(""), 3000);
        }
        setCreateLoading(false);
        return;
      }
      if (!createEmail || !createPassword || !createConfirmPassword) {
        setError("Please fill email, password, and confirm password.");
        setCreateLoading(false);
        return;
      }
      if (createPassword !== createConfirmPassword) {
        setError("Passwords do not match.");
        setCreateLoading(false);
        return;
      }
      if (createPassword.length < 6) {
        setError("Password must be at least 6 characters.");
        setCreateLoading(false);
        return;
      }
      const res = await registerAdmin({
        email: createEmail,
        password: createPassword,
        confirmPassword: createConfirmPassword,
      });
      if (res.success && res.data?.requestId) {
        setCreateOtpRequestId(res.data.requestId);
        setSuccess("OTP sent to the new admin's email. Enter the code below to complete registration.");
      }
    } catch (err) {
      setError(err.message || "Failed to create admin");
    } finally {
      setCreateLoading(false);
    }
  };

  const openEdit = (admin) => {
    setEditingId(admin._id);
    setEditEmail(admin.email);
    setEditPassword("");
    setEditConfirmPassword("");
    setEditIsActive(admin.isActive !== false);
    setEditOtpRequestId(null);
    setEditOtp("");
    setEditLoading(false);
  };

  const closeEdit = () => {
    setEditingId(null);
    setEditEmail("");
    setEditPassword("");
    setEditConfirmPassword("");
    setEditOtpRequestId(null);
    setEditOtp("");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    setError("");
    setSuccess("");
    setEditLoading(true);
    try {
      if (editOtpRequestId) {
        const res = await verifyAdminUpdateOtp(editingId, editOtpRequestId, editOtp);
        if (res.success) {
          setSuccess("Admin updated successfully.");
          closeEdit();
          fetchAdmins();
          setTimeout(() => setSuccess(""), 3000);
        }
        setEditLoading(false);
        return;
      }
      const updateData = {};
      if (editEmail) updateData.email = editEmail;
      if (editPassword) {
        if (editPassword !== editConfirmPassword) {
          setError("Passwords do not match.");
          setEditLoading(false);
          return;
        }
        if (editPassword.length < 6) {
          setError("Password must be at least 6 characters.");
          setEditLoading(false);
          return;
        }
        updateData.password = editPassword;
        updateData.confirmPassword = editConfirmPassword;
      }
      updateData.isActive = editIsActive;
      if (!updateData.email && !updateData.password && Object.keys(updateData).length <= 1) {
        setError("Change at least email or password, or toggle active status.");
        setEditLoading(false);
        return;
      }
      const res = await startAdminUpdate(editingId, updateData);
      if (res.success && res.data?.requestId) {
        setEditOtpRequestId(res.data.requestId);
        setSuccess("OTP sent to the admin's email. Enter the code below to apply changes.");
      }
    } catch (err) {
      setError(err.message || "Failed to update admin");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setDeleteLoading(true);
    try {
      await deleteAdmin(id);
      setSuccess("Admin deleted successfully.");
      setDeleteConfirmId(null);
      fetchAdmins();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to delete admin");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto mt-4 p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-start" style={{ color: colors.text.primary }}>
        Manage accounts
      </h2>
      <p className="text-sm mb-6" style={{ color: colors.neutral[500] }}>
        Create, update, or remove admin accounts. New admins have full access. Email and password changes require OTP verification.
      </p>

      {success && (
        <div className="mb-4 p-3 text-green-800 bg-green-200 rounded">✓ {success}</div>
      )}
      {error && (
        <div className="mb-4 p-3 text-red-800 bg-red-200 rounded">✗ {error}</div>
      )}

      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-md text-white font-semibold cursor-pointer"
          style={{ backgroundColor: colors.blue[600] }}
        >
          <MdPersonAdd size={20} />
          Add admin
        </button>
      </div>

      {showCreateForm && (
        <div className="mb-8 p-6 border rounded-lg" style={{ borderColor: colors.neutral[200] }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text.primary }}>
            Create new admin
          </h3>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>Email</label>
              <input
                type="email"
                value={createEmail}
                onChange={(e) => setCreateEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[200] }}
                disabled={!!createOtpRequestId}
              />
            </div>
            {!createOtpRequestId && (
              <>
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>Password</label>
                  <div className="relative">
                    <input
                      type={createShowPassword ? "text" : "password"}
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full p-2 border rounded pr-10 focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.neutral[200] }}
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={() => setCreateShowPassword(!createShowPassword)}
                    >
                      {createShowPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>Confirm password</label>
                  <input
                    type="password"
                    value={createConfirmPassword}
                    onChange={(e) => setCreateConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>
              </>
            )}
            {createOtpRequestId && (
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>OTP (sent to new admin email)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={createOtp}
                  onChange={(e) => setCreateOtp(e.target.value)}
                  placeholder="6-digit code"
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.neutral[200] }}
                />
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createLoading}
                className="px-4 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: colors.blue[600] }}
              >
                {createLoading ? "Processing..." : createOtpRequestId ? "Verify OTP & create" : "Send OTP"}
              </button>
              <button
                type="button"
                onClick={clearCreateForm}
                className="px-4 py-2 border rounded-md cursor-pointer"
                style={{ borderColor: colors.neutral[200] }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-center py-8" style={{ color: colors.neutral[500] }}>Loading accounts...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ borderColor: colors.neutral[200] }}>
            <thead>
              <tr style={{ backgroundColor: colors.neutral[100] }}>
                <th className="text-left p-3 border-b font-semibold" style={{ borderColor: colors.neutral[200] }}>Email</th>
                <th className="text-left p-3 border-b font-semibold" style={{ borderColor: colors.neutral[200] }}>Role</th>
                <th className="text-left p-3 border-b font-semibold" style={{ borderColor: colors.neutral[200] }}>Status</th>
                <th className="text-left p-3 border-b font-semibold" style={{ borderColor: colors.neutral[200] }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin._id} className="border-b" style={{ borderColor: colors.neutral[200] }}>
                  <td className="p-3">{admin.email}</td>
                  <td className="p-3 capitalize">{admin.role || "admin"}</td>
                  <td className="p-3">{admin.isActive !== false ? "Active" : "Inactive"}</td>
                  <td className="p-3 flex gap-2">
                    {admin.role !== "superadmin" && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(admin)}
                          className="p-2 rounded cursor-pointer"
                          style={{ backgroundColor: colors.blue[50], color: colors.blue[600] }}
                          title="Edit"
                        >
                          <MdEdit size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(admin._id)}
                          className="p-2 rounded cursor-pointer"
                          style={{ backgroundColor: colors.red?.[50] || "#fef2f2", color: colors.red?.[600] || "#dc2626" }}
                          title="Delete"
                        >
                          <MdDelete size={18} />
                        </button>
                      </>
                    )}
                    {admin.role === "superadmin" && (
                      <span className="text-xs" style={{ color: colors.neutral[500] }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingId && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text.primary }}>Edit admin</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                  style={{ borderColor: colors.neutral[200] }}
                  disabled={!!editOtpRequestId}
                />
              </div>
              {!editOtpRequestId && (
                <>
                  <div>
                    <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>New password (leave blank to keep)</label>
                    <div className="relative">
                      <input
                        type={editShowPassword ? "text" : "password"}
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        placeholder="Optional"
                        className="w-full p-2 border rounded pr-10 focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.neutral[200] }}
                      />
                      <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setEditShowPassword(!editShowPassword)}>
                        {editShowPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>Confirm password</label>
                    <input
                      type="password"
                      value={editConfirmPassword}
                      onChange={(e) => setEditConfirmPassword(e.target.value)}
                      placeholder="If changing password"
                      className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.neutral[200] }}
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editIsActive}
                      onChange={(e) => setEditIsActive(e.target.checked)}
                    />
                    <span className="text-sm font-semibold" style={{ color: colors.neutral[600] }}>Active</span>
                  </label>
                </>
              )}
              {editOtpRequestId && (
                <div>
                  <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[600] }}>OTP</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={editOtp}
                    onChange={(e) => setEditOtp(e.target.value)}
                    placeholder="6-digit code"
                    className="w-full p-2 border rounded focus:outline-none focus:ring-2"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={editLoading}
                  className="px-4 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: colors.blue[600] }}
                >
                  {editLoading ? "Processing..." : editOtpRequestId ? "Verify OTP & update" : "Send OTP"}
                </button>
                <button type="button" onClick={closeEdit} className="px-4 py-2 border rounded-md cursor-pointer" style={{ borderColor: colors.neutral[200] }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
            <p className="mb-4" style={{ color: colors.text.primary }}>Are you sure you want to delete this admin? This cannot be undone.</p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 border rounded-md cursor-pointer"
                style={{ borderColor: colors.neutral[200] }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: colors.red?.[600] || "#dc2626" }}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
