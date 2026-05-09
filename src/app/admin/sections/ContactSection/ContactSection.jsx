"use client";

import { colors } from "@/config/colorConfig";
import { useState, useEffect } from "react";
import { Plus, Trash, Edit } from "lucide-react";
import {
  getContact,
  createContact,
  updateContact,
  deleteContact,
} from "./services/contactSectionService";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";

export default function ContactSection() {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [offices, setOffices] = useState([]);
  const [contactId, setContactId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [activeTab, setActiveTab] = useState("content");
  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingOfficeIndex, setEditingOfficeIndex] = useState(null);
  const [tempOffice, setTempOffice] = useState({
    title: "",
    address: "",
    phone: "",
    email: "",
  });

  // Load contact data on mount
  useEffect(() => {
    const fetchContact = async () => {
      try {
        setLoading(true);
        const data = await getContact();
        if (data && data.length > 0) {
          // Load first contact document
          const contact = data[0];
          setContactId(contact._id);
          setSectionTitle(contact.sectionTitle || "");
          setSectionDescription(contact.sectionDescription || "");
          setOffices(contact.offices || []);
        }
      } catch (err) {
        console.error("Failed to load contact data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, []);

  const addOffice = () => {
    setTempOffice({
      title: "",
      address: "",
      phone: "",
      email: "",
    });
    setEditingOfficeIndex(null);
    setShowForm(true);
  };

  const openEditOffice = (index) => {
    setTempOffice(offices[index]);
    setEditingOfficeIndex(index);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingOfficeIndex(null);
    setTempOffice({
      title: "",
      address: "",
      phone: "",
      email: "",
    });
  };

  const handleOfficeChange = (field, value) => {
    setTempOffice((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const saveOffice = async () => {
    if (
      !tempOffice.title ||
      !tempOffice.address ||
      !tempOffice.phone ||
      !tempOffice.email
    ) {
      setError("Please fill in all office fields");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let updatedOffices;
      if (editingOfficeIndex !== null) {
        // Update existing office
        updatedOffices = offices.map((office, index) =>
          index === editingOfficeIndex ? tempOffice : office,
        );
      } else {
        // Add new office
        updatedOffices = [...offices, tempOffice];
      }

      const payload = {
        sectionTitle,
        sectionDescription,
        offices: updatedOffices,
      };

      let result;
      if (contactId) {
        result = await updateContact(contactId, payload);
      } else {
        result = await createContact(payload);
        setContactId(result._id);
      }

      setSectionTitle(result.sectionTitle || "");
      setSectionDescription(result.sectionDescription || "");
      setOffices(result.offices || []);
      setSuccessMessage(
        editingOfficeIndex !== null
          ? "Office updated successfully!"
          : "Office added successfully!",
      );
      setTimeout(() => setSuccessMessage(null), 3000);
      closeForm();
    } catch (err) {
      console.error("Failed to save office:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeOffice = async (index) => {
    const office = offices[index];

    if (!confirm("Are you sure you want to delete this office?")) {
      return;
    }

    try {
      setLoading(true);
      const updatedOffices = offices.filter((_, i) => i !== index);

      const payload = {
        sectionTitle,
        sectionDescription,
        offices: updatedOffices,
      };

      if (contactId) {
        await updateContact(contactId, payload);
      }

      setOffices(updatedOffices);
      setSuccessMessage("Office deleted successfully!");
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error("Failed to delete office:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "seo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.contact;
          setSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load contact SEO meta:", err);
      }
    };
    loadSeo();
  }, [activeTab]);

  const saveSeoMeta = async () => {
    setSeoLoading(true);
    setSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta.contact = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "Contact SEO meta saved." });
      setTimeout(() => setSeoMessage(null), 4000);
    } catch (err) {
      setSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setSeoLoading(false);
    }
  };

  return (
    <div>
      <h2
        className="text-3xl font-bold mb-2 uppercase"
        style={{ color: colors.text.primary }}
      >
        Contact Page
      </h2>
      <p className="mb-6 text-sm text-slate-600">
        Manage the contact page content, office locations, and SEO settings.
      </p>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 border-b" style={{ borderColor: colors.neutral[200] }}>
        {[
          { id: "content", label: "CONTENT" },
          { id: "seo", label: "SEO META" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 text-sm font-semibold border-b-2 transition-colors uppercase"
            style={{
              borderColor: activeTab === tab.id ? colors.blue[600] : "transparent",
              color: activeTab === tab.id ? colors.blue[600] : colors.neutral[500],
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {successMessage && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-4 rounded-md text-white"
            style={{ backgroundColor: colors.green[600] }}
          >
            {successMessage}
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-4 rounded-md text-white"
            style={{ backgroundColor: colors.red[600] }}
          >
            {error}
          </div>
        </div>
      )}

      {activeTab === "seo" && (
        <section
          className="mb-8 p-6 border rounded-lg space-y-4"
          style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
        >
          <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>
            Contact Page – SEO Meta
          </h3>
          <p className="text-sm" style={{ color: colors.neutral[500] }}>
            Override the meta title and description for <code>/contact-us</code>.
          </p>
          {seoMessage && (
            <div
              className="p-3 rounded-md text-sm text-white"
              style={{ backgroundColor: seoMessage.type === "success" ? colors.green[600] : colors.red[600] }}
            >
              {seoMessage.text}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Title</label>
              <input
                type="text"
                value={seoMeta.title}
                onChange={(e) => setSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Custom title for Contact page"
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[300], color: colors.text.primary, backgroundColor: colors.background.white }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta Description</label>
              <textarea
                value={seoMeta.description}
                onChange={(e) => setSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
                placeholder="Custom description for Contact page"
                className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
                style={{ borderColor: colors.neutral[300], color: colors.text.primary, backgroundColor: colors.background.white }}
              />
            </div>
            <button
              onClick={saveSeoMeta}
              disabled={seoLoading}
              className="px-5 py-2 rounded-lg text-white font-semibold text-sm uppercase"
              style={{ backgroundColor: seoLoading ? colors.neutral[400] : colors.blue[600] }}
            >
              {seoLoading ? "Saving..." : "Save SEO Meta"}
            </button>
          </div>
        </section>
      )}

      {activeTab === "content" && <div
        className="rounded-lg shadow-md p-6 space-y-10"
        style={{ backgroundColor: colors.background.white }}
      >
        <section>
          <h3 className="text-xl font-semibold mb-4">Section Content</h3>

          <div className="space-y-4">
            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Section Title *
              </label>
              <input
                type="text"
                placeholder="Contact Us"
                value={sectionTitle}
                onChange={(e) => setSectionTitle(e.target.value)}
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[300],
                  backgroundColor: colors.background.light,
                }}
              />
            </div>

            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Section Description *
              </label>
              <textarea
                rows="4"
                placeholder="Get in touch with our global offices..."
                value={sectionDescription}
                onChange={(e) => setSectionDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[300],
                  backgroundColor: colors.background.light,
                }}
              />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Office Locations</h3>
            <button
              onClick={addOffice}
              className="flex items-center gap-2 px-4 py-2 rounded-md cursor-pointer font-semibold text-white"
              style={{ backgroundColor: colors.blue[600] }}
            >
              <Plus size={18} /> Add Office
            </button>
          </div>

          {/* OFFICE CARDS - Only show when not editing */}
          {!showForm && (
            <>
              {loading ? (
                <p className="text-neutral-600">Loading contact data...</p>
              ) : offices.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No office locations added yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {offices.map((office, index) => (
                    <div
                      key={index}
                      className="p-6 rounded-lg border hover:shadow-md transition"
                      style={{
                        backgroundColor: colors.background.light,
                        borderColor: colors.neutral[200],
                      }}
                    >
                      <h4 className="text-lg font-semibold mb-3 capitalize">
                        {office.title || "Untitled Office"}
                      </h4>

                      <div className="space-y-2 mb-4 text-sm">
                        <p>
                          <span
                            style={{ color: colors.neutral[500] }}
                            className="font-semibold"
                          >
                            Address:
                          </span>{" "}
                          {office.address}
                        </p>
                        <p>
                          <span
                            style={{ color: colors.neutral[500] }}
                            className="font-semibold"
                          >
                            Phone:
                          </span>{" "}
                          <a
                            href={`tel:${office.phone}`}
                            className="text-blue-600 hover:underline"
                          >
                            {office.phone}
                          </a>
                        </p>
                        <p>
                          <span
                            style={{ color: colors.neutral[500] }}
                            className="font-semibold"
                          >
                            Email:
                          </span>{" "}
                          <a
                            href={`mailto:${office.email}`}
                            className="text-blue-600 hover:underline"
                          >
                            {office.email}
                          </a>
                        </p>
                      </div>

                      <div className="flex justify-between gap-2">
                        <button
                          onClick={() => openEditOffice(index)}
                          disabled={loading}
                          className="text-blue-600 flex items-center gap-1 cursor-pointer text-sm disabled:opacity-50 hover:underline font-semibold"
                        >
                          <Edit size={14} /> Edit
                        </button>

                        <button
                          onClick={() => removeOffice(index)}
                          disabled={loading}
                          className="text-red-600 flex items-center gap-1 cursor-pointer text-sm disabled:opacity-50 hover:text-red-700"
                        >
                          <Trash size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* OFFICE FORM - Show when editing/adding */}
          {showForm && (
            <div
              className="p-6 border rounded-lg space-y-4"
              style={{
                borderColor: colors.blue[300],
                backgroundColor: colors.blue[50],
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold">
                  {editingOfficeIndex !== null
                    ? "Edit Office"
                    : "Add New Office"}
                </h4>
                <button
                  onClick={closeForm}
                  className="text-sm font-semibold px-4 py-2 rounded-md text-gray-700 border border-gray-300 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Office Title *
                </label>
                <input
                  type="text"
                  placeholder="Office Title (e.g. United Kingdom – Global Headquarter)"
                  value={tempOffice.title || ""}
                  onChange={(e) => handleOfficeChange("title", e.target.value)}
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[300],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Office Address *
                </label>
                <textarea
                  rows="3"
                  placeholder="Office Address"
                  value={tempOffice.address || ""}
                  onChange={(e) =>
                    handleOfficeChange("address", e.target.value)
                  }
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[300],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Phone Number *
                </label>
                <input
                  type="text"
                  placeholder="Phone Number"
                  value={tempOffice.phone || ""}
                  onChange={(e) => handleOfficeChange("phone", e.target.value)}
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[300],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={tempOffice.email || ""}
                  onChange={(e) => handleOfficeChange("email", e.target.value)}
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[300],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={saveOffice}
                  disabled={loading}
                  className="px-6 py-2 rounded-md font-semibold cursor-pointer text-white disabled:opacity-50"
                  style={{ backgroundColor: colors.green[600] }}
                >
                  {loading
                    ? "Saving..."
                    : editingOfficeIndex !== null
                      ? "Update Office"
                      : "Add Office"}
                </button>

                <button
                  onClick={closeForm}
                  className="px-6 py-2 rounded-md font-semibold cursor-pointer border"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="pt-4 flex gap-3">
          <button
            onClick={() => {
              // Save section title and description
              if (!sectionTitle || !sectionDescription) {
                setError("Please fill in section title and description");
                return;
              }

              if (contactId) {
                const payload = {
                  sectionTitle,
                  sectionDescription,
                  offices,
                };
                updateContact(contactId, payload)
                  .then((result) => {
                    setSuccessMessage("Contact data saved successfully!");
                    setTimeout(() => setSuccessMessage(null), 3000);
                  })
                  .catch((err) => {
                    setError(err.message);
                  });
              } else if (offices.length > 0) {
                const payload = {
                  sectionTitle,
                  sectionDescription,
                  offices,
                };
                createContact(payload)
                  .then((result) => {
                    setContactId(result._id);
                    setSuccessMessage("Contact data created successfully!");
                    setTimeout(() => setSuccessMessage(null), 3000);
                  })
                  .catch((err) => {
                    setError(err.message);
                  });
              } else {
                setError("Please add at least one office");
              }
            }}
            disabled={loading}
            className="px-6 py-2 rounded-md font-semibold cursor-pointer text-white disabled:opacity-50"
            style={{ backgroundColor: colors.blue[600] }}
          >
            {loading ? "Saving..." : "Save Contact"}
          </button>
        </div>
      </div>}
    </div>
  );
}
