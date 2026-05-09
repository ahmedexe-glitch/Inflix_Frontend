"use client";

import { colors } from "@/config/colorConfig";
import { useState, useEffect } from "react";
import { Plus, Trash } from "lucide-react";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getProjectsSectionConfig,
  updateProjectsSectionConfig,
} from "./services/projectsSectionService";

export default function ProjectsSection() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    alt: "",
    title: "",
    href: "",
    imageWidth: "",
    imageHeight: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [sectionConfig, setSectionConfig] = useState({
    sectionSubtitle: "",
    sectionTitle: "",
    sectionDescription: "",
  });
  const [sectionSaving, setSectionSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [projectsData, configData] = await Promise.all([
          getProjects(),
          getProjectsSectionConfig(),
        ]);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
        if (configData) {
          setSectionConfig({
            sectionSubtitle: configData.sectionSubtitle ?? "",
            sectionTitle: configData.sectionTitle ?? "",
            sectionDescription: configData.sectionDescription ?? "",
          });
        }
      } catch (err) {
        setError(err.message || "Failed to load projects");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const saveSectionConfig = async () => {
    try {
      setSectionSaving(true);
      setError(null);
      await updateProjectsSectionConfig(sectionConfig);
      setSuccess("Section header updated!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSectionSaving(false);
    }
  };

  const openAddForm = () => {
    setFormData({
      alt: "",
      title: "",
      href: "",
      imageWidth: "",
      imageHeight: "",
    });
    setImageFile(null);
    setEditingId(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({
      alt: "",
      title: "",
      href: "",
      imageWidth: "",
      imageHeight: "",
    });
    setImageFile(null);
    setEditingId(null);
  };

  const openEditForm = (item) => {
    setFormData({
      alt: item.alt || "",
      title: item.title || "",
      href: item.href || "",
      imageWidth: item.imageWidth != null && item.imageWidth !== "" ? item.imageWidth : "",
      imageHeight: item.imageHeight != null && item.imageHeight !== "" ? item.imageHeight : "",
    });
    setImageFile(null);
    setEditingId(item._id);
    setShowForm(true);
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const saveProject = async () => {
    if (!editingId && !imageFile) {
      setError("Please select an image file");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = new FormData();
      if (imageFile) data.append("image", imageFile);
      data.append("alt", formData.alt || "");
      data.append("title", formData.title || "");
      data.append("href", formData.href || "");
      if (formData.imageWidth !== "" && formData.imageWidth != null) data.append("imageWidth", String(formData.imageWidth));
      if (formData.imageHeight !== "" && formData.imageHeight != null) data.append("imageHeight", String(formData.imageHeight));

      if (editingId) {
        const updated = await updateProject(editingId, data);
        setProjects((prev) =>
          prev.map((p) => (p._id === editingId ? updated : p))
        );
        setSuccess("Project updated successfully!");
      } else {
        const created = await createProject(data);
        setProjects((prev) => [...prev, created]);
        setSuccess("Project created successfully!");
      }

      setTimeout(() => setSuccess(null), 3000);
      closeForm();
    } catch (err) {
      setError(err.message || "Failed to save project");
    } finally {
      setLoading(false);
    }
  };

  const removeProject = async (index) => {
    const item = projects[index];
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    try {
      setLoading(true);
      if (item._id) await deleteProject(item._id);
      setProjects((prev) => prev.filter((_, i) => i !== index));
      setSuccess("Project deleted successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to delete project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2
          className="text-3xl font-bold"
          style={{ color: colors.text.primary }}
        >
          Projects (Marquee Loop)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage the projects/logo loop section that shows client logos or project badges on the
          home page. Hero text and individual logos are organized into separate blocks below.
        </p>
      </div>

      {success && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-4 rounded-md text-white"
            style={{ backgroundColor: colors.green[600] }}
          >
            {success}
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

      <div
        className="rounded-lg shadow-md p-6 space-y-8"
        style={{ backgroundColor: colors.background.white }}
      >
        {/* Section header – Projects/logo loop block on homepage */}
        <section
          className="p-5 border rounded-lg space-y-4"
          style={{
            borderColor: colors.neutral[200],
            backgroundColor: colors.background.light,
          }}
        >
          <div>
            <h3
              className="text-lg font-semibold"
              style={{ color: colors.neutral[800] }}
            >
              Section header
            </h3>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl">
              Controls the subtitle, title, and short description above the logo loop on the
              homepage.
            </p>
          </div>
          <div className="space-y-4 mt-1">
            <div>
              <label
                className="block text-sm font-semibold mb-1"
                style={{ color: colors.neutral[500] }}
              >
                Subtitle
              </label>
              <input
                type="text"
                placeholder="OUR CLIENTS"
                value={sectionConfig.sectionSubtitle}
                onChange={(e) =>
                  setSectionConfig((p) => ({
                    ...p,
                    sectionSubtitle: e.target.value,
                  }))
                }
                className="w-full border rounded-md px-3 py-2"
                style={{ borderColor: colors.neutral[200] }}
              />
            </div>
            <div>
              <label
                className="block text-sm font-semibold mb-1"
                style={{ color: colors.neutral[500] }}
              >
                Title
              </label>
              <input
                type="text"
                placeholder="Some of our Completed Projects"
                value={sectionConfig.sectionTitle}
                onChange={(e) =>
                  setSectionConfig((p) => ({
                    ...p,
                    sectionTitle: e.target.value,
                  }))
                }
                className="w-full border rounded-md px-3 py-2"
                style={{ borderColor: colors.neutral[200] }}
              />
            </div>
            <div>
              <label
                className="block text-sm font-semibold mb-1"
                style={{ color: colors.neutral[500] }}
              >
                Description
              </label>
              <textarea
                rows={3}
                placeholder="Trusted by leading organizations worldwide..."
                value={sectionConfig.sectionDescription}
                onChange={(e) =>
                  setSectionConfig((p) => ({
                    ...p,
                    sectionDescription: e.target.value,
                  }))
                }
                className="w-full border rounded-md px-3 py-2"
                style={{ borderColor: colors.neutral[200] }}
              />
            </div>
            <button
              onClick={saveSectionConfig}
              disabled={sectionSaving}
              className="px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {sectionSaving ? "Saving..." : "Save section header"}
            </button>
          </div>
        </section>

        {showForm && (
          <section
            className="rounded-lg border p-6 space-y-4"
            style={{
              borderColor: colors.blue[300],
              backgroundColor: colors.blue[50],
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">
                {editingId ? "Edit project" : "Add project"}
              </h3>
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
                Image *
                {editingId && (
                  <span className="font-normal text-gray-500 ml-2">
                    (leave empty to keep current)
                  </span>
                )}
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.white,
                }}
              />
              {imageFile && (
                <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
                  Selected: {imageFile.name}
                </p>
              )}
            </div>

            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Alt text
              </label>
              <input
                type="text"
                value={formData.alt}
                onChange={(e) => handleFormChange("alt", e.target.value)}
                placeholder="Logo description"
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.white,
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Width (px)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.imageWidth}
                  onChange={(e) => handleFormChange("imageWidth", e.target.value)}
                  placeholder="e.g. 120"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Height (px)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.imageHeight}
                  onChange={(e) => handleFormChange("imageHeight", e.target.value)}
                  placeholder="e.g. 60"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>
            </div>

            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleFormChange("title", e.target.value)}
                placeholder="Project or client name"
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.white,
                }}
              />
            </div>

            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Link (href)
              </label>
              <input
                type="url"
                value={formData.href}
                onChange={(e) => handleFormChange("href", e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.white,
                }}
              />
            </div>

            <button
              onClick={saveProject}
              disabled={loading}
              className="px-6 py-2 rounded-md font-semibold cursor-pointer text-white disabled:opacity-50"
              style={{ backgroundColor: colors.green[600] }}
            >
              {loading ? "Saving..." : editingId ? "Update" : "Add project"}
            </button>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold" style={{ color: colors.neutral[800] }}>
                Projects
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Add, edit, or remove logos that appear in the scrolling logo/projects loop.
              </p>
            </div>
            <button
              onClick={openAddForm}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-md font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: colors.blue[600] }}
            >
              <Plus size={18} /> Add project
            </button>
          </div>

          {loading && !showForm ? (
            <p style={{ color: colors.neutral[500] }}>Loading...</p>
          ) : projects.length === 0 ? (
            <p style={{ color: colors.neutral[500] }}>No projects yet. Add one to show in the logo loop.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((item, index) => (
                <div
                  key={item._id || index}
                  className="p-4 rounded-lg border flex items-center justify-between"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.light,
                  }}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {item.src && (
                      <img
                        src={item.src}
                        alt={item.alt || item.title || "Project"}
                        className="w-14 h-14 object-contain rounded bg-white border"
                        style={{ borderColor: colors.neutral[200] }}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{item.title || item.alt || "Untitled"}</p>
                      <p className="text-xs truncate" style={{ color: colors.neutral[500] }}>
                        {item.src ? "Cloudinary" : "—"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => openEditForm(item)}
                      className="text-blue-600 cursor-pointer font-semibold text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => removeProject(index)}
                      className="text-red-600 flex items-center gap-1 cursor-pointer text-sm"
                    >
                      <Trash size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
