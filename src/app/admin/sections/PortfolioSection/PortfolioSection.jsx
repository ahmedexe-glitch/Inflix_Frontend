"use client";

import dynamic from "next/dynamic";
import { colors } from "@/config/colorConfig";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Trash } from "lucide-react";
import {
  getPortfolio,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  getPortfolioSectionConfig,
  updatePortfolioSectionConfig,
} from "./services/portfolioSectionService";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import { getSeoMeta, updateSeoMeta } from "../SeoSection/services/seoSectionService";

const TinyEditor = dynamic(
  () => import("@/app/admin/components/TinyEditor"),
  { ssr: false }
);

export default function PortfolioSection() {
  const [activeTab, setActiveTab] = useState("content");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    tag: "",
    url: "",
    icon: "",
    iconAlt: "",
    iconWidth: "",
    iconHeight: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [sectionConfig, setSectionConfig] = useState({
    heroTitle: "Inflix",
    heroHighlight: "Portfolio",
    heroDescription: "",
  });
  const [headerSaving, setHeaderSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [portfolios, config] = await Promise.all([
          getPortfolio(),
          getPortfolioSectionConfig().catch(() => null),
        ]);
        setProjects(portfolios ?? []);
        if (config) {
          setSectionConfig({
            heroTitle: config.heroTitle ?? "Inflix",
            heroHighlight: config.heroHighlight ?? "Portfolio",
            heroDescription: config.heroDescription ?? "",
          });
        }
      } catch (err) {
        console.error("Failed to load portfolio data:", err);
        setError("Failed to load portfolio data");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const openAddForm = () => {
    setFormData({
      title: "",
      tag: "",
      url: "",
      icon: "",
      iconAlt: "",
      iconWidth: "",
      iconHeight: "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({
      title: "",
      tag: "",
      url: "",
      icon: "",
      iconAlt: "",
      iconWidth: "",
      iconHeight: "",
    });
    setEditingId(null);
  };

  const openEditForm = (project) => {
    setFormData({
      title: project.title,
      tag: project.tag,
      url: project.url || "",
      icon: project.icon || "",
      iconAlt: project.iconAlt ?? "",
      iconWidth: project.iconWidth != null && project.iconWidth !== "" ? project.iconWidth : "",
      iconHeight: project.iconHeight != null && project.iconHeight !== "" ? project.iconHeight : "",
    });
    setEditingId(project._id);
    setShowForm(true);
  };

  const handleFormChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const addProject = async () => {
    if (!formData.title || !formData.tag) {
      setError("Title and tag are required");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (editingId) {
        const updatedProject = await updatePortfolio(editingId, {
          title: formData.title,
          tag: formData.tag,
          url: formData.url,
          icon: formData.icon,
          iconAlt: formData.iconAlt ?? "",
          iconWidth: formData.iconWidth != null && formData.iconWidth !== "" ? formData.iconWidth : null,
          iconHeight: formData.iconHeight != null && formData.iconHeight !== "" ? formData.iconHeight : null,
        });
        setProjects(
          projects.map((p) => (p._id === editingId ? updatedProject.data : p)),
        );
        setSuccess("Project updated successfully!");
      } else {
        const newProject = await createPortfolio({
          title: formData.title,
          tag: formData.tag,
          url: formData.url,
          icon: formData.icon,
          iconAlt: formData.iconAlt ?? "",
          iconWidth: formData.iconWidth != null && formData.iconWidth !== "" ? formData.iconWidth : null,
          iconHeight: formData.iconHeight != null && formData.iconHeight !== "" ? formData.iconHeight : null,
        });
        setProjects([...projects, newProject.data]);
        setSuccess("Project added successfully!");
      }

      setTimeout(() => setSuccess(null), 3000);
      closeForm();
    } catch (err) {
      setError(err.message || "Failed to save project");
      console.error("Error saving project:", err);
    } finally {
      setLoading(false);
    }
  };

  const removeProject = async (index) => {
    const project = projects[index];
    if (!window.confirm("Are you sure you want to remove this project?")) return;

    if (project._id) {
      try {
        setLoading(true);
        await deletePortfolio(project._id);
        setProjects(projects.filter((_, i) => i !== index));
        setSuccess("Project deleted successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.message || "Failed to delete project");
        console.error("Error deleting project:", err);
      } finally {
        setLoading(false);
      }
    } else {
      setProjects(projects.filter((_, i) => i !== index));
    }
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const portfolios = await getPortfolio();
      setProjects(portfolios);
      setSuccess("Portfolio updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save portfolio");
      console.error("Error saving portfolio:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveSectionHeader = async () => {
    try {
      setHeaderSaving(true);
      setError(null);
      await updatePortfolioSectionConfig({
        heroTitle: sectionConfig.heroTitle,
        heroHighlight: sectionConfig.heroHighlight,
        heroDescription: sectionConfig.heroDescription,
      });
      setSuccess("Portfolio section header saved!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err?.message || "Failed to save section header");
    } finally {
      setHeaderSaving(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "seo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.portfolio;
          setSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load portfolio SEO meta:", err);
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
      pageMeta.portfolio = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "Portfolio SEO meta saved." });
      setTimeout(() => setSeoMessage(null), 4000);
    } catch (err) {
      setSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setSeoLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2
          className="text-3xl font-bold uppercase"
          style={{ color: colors.text.primary }}
        >
          Portfolio Page
        </h2>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {[
            { value: "content", label: "Content" },
            { value: "seo", label: "SEO Meta" },
          ].map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors uppercase cursor-pointer"
                style={{
                  borderColor: isActive ? colors.blue[600] : colors.neutral[200],
                  backgroundColor: isActive ? "rgba(32, 61, 162, 0.08)" : "transparent",
                  color: isActive ? colors.blue[600] : colors.text.primary,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "seo" && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200 space-y-4">
          <h3 className="text-xl font-bold uppercase" style={{ color: colors.text.primary }}>Portfolio Page – SEO Meta</h3>
          <p className="text-sm" style={{ color: colors.neutral[500] }}>
            Override the meta title and description for the Portfolio page. Leave blank to use the site-wide default.
          </p>
          {seoMessage && (
            <div
              className="p-3 rounded-lg"
              style={{
                backgroundColor: seoMessage.type === "success" ? "#D1FAE5" : "#FEE2E2",
                color: seoMessage.type === "success" ? "#065F46" : "#991B1B",
              }}
            >
              {seoMessage.text}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta title</label>
            <input
              type="text"
              value={seoMeta.title}
              onChange={(e) => setSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Portfolio page title for search engines"
              className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta description</label>
            <textarea
              value={seoMeta.description}
              onChange={(e) => setSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short description for search engines (recommended 150–160 characters)"
              rows={3}
              className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 resize-y"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveSeoMeta}
              disabled={seoLoading}
              className="px-6 py-2 rounded-lg text-white font-semibold cursor-pointer shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {seoLoading ? "Saving..." : "Save SEO Meta"}
            </button>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-md text-white" style={{ backgroundColor: colors.green[600] }}>
            {success}
          </div>
        </div>
      )}
      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-md text-white" style={{ backgroundColor: colors.red[600] }}>
            {error}
          </div>
        </div>
      )}
      {activeTab === "content" && <div className="rounded-lg shadow-md p-6 space-y-8" style={{ backgroundColor: colors.background.white }}>
        <section className="rounded-lg border p-5 space-y-4" style={{ borderColor: colors.neutral[200] }}>
          <div>
            <h3 className="text-xl font-semibold" style={{ color: colors.neutral[800] }}>
              Portfolio page hero (title & description)
            </h3>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl">
              Controls the main heading and short description shown at the top of the public
              portfolio page.
            </p>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Hero title (before highlight)</label>
                <input type="text" value={sectionConfig.heroTitle ?? ""} onChange={(e) => setSectionConfig((p) => ({ ...p, heroTitle: e.target.value }))} placeholder="Inflix" className="w-full px-4 py-2 rounded-md border" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Hero highlight (styled in blue)</label>
                <input type="text" value={sectionConfig.heroHighlight ?? ""} onChange={(e) => setSectionConfig((p) => ({ ...p, heroHighlight: e.target.value }))} placeholder="Portfolio" className="w-full px-4 py-2 rounded-md border" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Hero description</label>
              <TinyEditor
                value={sectionConfig.heroDescription ?? ""}
                setValue={(content) => setSectionConfig((p) => ({ ...p, heroDescription: content ?? "" }))}
              />
            </div>
            <button type="button" onClick={saveSectionHeader} disabled={headerSaving} className="px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60 font-semibold" style={{ backgroundColor: colors.blue[600] }}>
              {headerSaving ? "Saving..." : "Save section header"}
            </button>
          </div>
        </section>
        {showForm && (
          <section className="rounded-lg border p-6 space-y-4" style={{ borderColor: colors.blue[300], backgroundColor: colors.blue[50] }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">{editingId ? "Edit Project" : "Add New Project"}</h3>
              <button onClick={closeForm} className="text-sm font-semibold px-4 py-2 rounded-md text-gray-700 border border-gray-300 hover:bg-gray-100 cursor-pointer">Cancel</button>
            </div>
            <div>
              <label style={{ color: colors.neutral[500] }} className="block text-sm font-semibold mb-2">Project Title</label>
              <input type="text" value={formData.title} onChange={(e) => handleFormChange("title", e.target.value)} placeholder="Project Title" className="w-full px-4 py-2 rounded-md border" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }} />
            </div>
            <div>
              <label style={{ color: colors.neutral[500] }} className="block text-sm font-semibold mb-2">Tag</label>
              <textarea rows="2" value={formData.tag} onChange={(e) => handleFormChange("tag", e.target.value)} placeholder="Project description or tag" className="w-full px-4 py-2 rounded-md border" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }} />
            </div>
            <div>
              <label style={{ color: colors.neutral[500] }} className="block text-sm font-semibold mb-2">
                Icon / image
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setUploadingIcon(true);
                    setError(null);
                    const { url } = await uploadImageApi(file);
                    handleFormChange("icon", url);
                  } catch (err) {
                    setError(err?.message || "Icon upload failed");
                  } finally {
                    setUploadingIcon(false);
                    e.target.value = "";
                  }
                }}
                disabled={uploadingIcon}
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer disabled:opacity-50"
              />
              {uploadingIcon && (
                <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
                  Uploading icon...
                </p>
              )}
              {formData.icon && (
                <div className="mt-3 flex items-center gap-3 flex-wrap">
                  <div className="relative w-14 h-14 rounded-md border overflow-hidden bg-neutral-100">
                    <Image
                      src={formData.icon}
                      alt={formData.iconAlt || "Portfolio icon preview"}
                      fill
                      className="object-contain"
                      unoptimized={!formData.icon?.includes("cloudinary.com")}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleFormChange("icon", "")}
                    className="text-sm font-medium text-red-600 hover:underline"
                  >
                    Remove icon
                  </button>
                </div>
              )}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label style={{ color: colors.neutral[500] }} className="block text-xs font-semibold mb-1">Alt text</label>
                  <input
                    type="text"
                    value={formData.iconAlt ?? ""}
                    onChange={(e) => handleFormChange("iconAlt", e.target.value)}
                    placeholder="Describe the icon"
                    className="w-full px-3 py-2 rounded-md border text-sm"
                    style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                  />
                </div>
                <div>
                  <label style={{ color: colors.neutral[500] }} className="block text-xs font-semibold mb-1">Width (px)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.iconWidth ?? ""}
                    onChange={(e) => handleFormChange("iconWidth", e.target.value)}
                    placeholder="e.g. 80"
                    className="w-full px-3 py-2 rounded-md border text-sm"
                    style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                  />
                </div>
                <div>
                  <label style={{ color: colors.neutral[500] }} className="block text-xs font-semibold mb-1">Height (px)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.iconHeight ?? ""}
                    onChange={(e) => handleFormChange("iconHeight", e.target.value)}
                    placeholder="e.g. 80"
                    className="w-full px-3 py-2 rounded-md border text-sm"
                    style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                  />
                </div>
              </div>
            </div>
            <div>
              <label style={{ color: colors.neutral[500] }} className="block text-sm font-semibold mb-2">URL</label>
              <input type="url" value={formData.url} onChange={(e) => handleFormChange("url", e.target.value)} placeholder="https://example.com" className="w-full px-4 py-2 rounded-md border" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }} />
            </div>
            <button onClick={addProject} disabled={loading} className="px-6 py-2 rounded-md font-semibold cursor-pointer text-white disabled:opacity-50" style={{ backgroundColor: colors.green[600] }}>
              {loading ? "Saving..." : editingId ? "Update Project" : "Add Project"}
            </button>
          </section>
        )}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold" style={{ color: colors.neutral[800] }}>
                Portfolio projects
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Add, edit, or remove individual projects that are shown in the portfolio list.
              </p>
            </div>
            <button onClick={openAddForm} disabled={loading} className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-md font-semibold text-white disabled:opacity-50" style={{ backgroundColor: colors.blue[600] }}>
              <Plus size={18} /> Add Project
            </button>
          </div>
          {projects.length === 0 && !loading && <p className="text-sm text-gray-500">No projects added yet.</p>}
          {loading && projects.length === 0 && <p className="text-sm text-gray-500">Loading projects...</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project, index) => (
              <div
                key={project._id || index}
                className="p-4 rounded-lg border flex items-center justify-between"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.light,
                }}
              >
                <div className="flex items-center gap-4 min-w-0">
                  {project.icon ? (
                    <div className="relative w-14 h-14 shrink-0 rounded bg-white border overflow-hidden" style={{ borderColor: colors.neutral[200] }}>
                      <Image
                        src={project.icon}
                        alt={(project.iconAlt && String(project.iconAlt).trim()) || project.title || "Portfolio"}
                        fill
                        className="object-contain"
                        unoptimized={!project.icon?.includes("cloudinary.com")}
                        sizes="56px"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 shrink-0 rounded bg-neutral-100 border flex items-center justify-center text-xs" style={{ borderColor: colors.neutral[200], color: colors.neutral[500] }}>
                      No icon
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{project.title || "Untitled"}</p>
                    <p className="text-xs truncate" style={{ color: colors.neutral[500] }}>
                      {project.tag || "—"}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => openEditForm(project)}
                    disabled={loading}
                    className="text-blue-600 cursor-pointer font-semibold text-sm disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => removeProject(index)}
                    disabled={loading}
                    className="text-red-600 flex items-center gap-1 cursor-pointer text-sm disabled:opacity-50"
                  >
                    <Trash size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        <div className="pt-4">
          <button onClick={handleSaveChanges} disabled={loading} className="px-6 py-2 rounded-md font-semibold cursor-pointer text-white disabled:opacity-50" style={{ backgroundColor: colors.blue[600] }}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>}
    </div>
  );
}
