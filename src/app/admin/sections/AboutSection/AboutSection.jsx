"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Trash, ChevronDown, ChevronRight } from "lucide-react";
import { colors } from "@/config/colorConfig";
import {
  getAbout,
  createAbout,
  updateAbout,
  deleteAbout,
} from "./services/aboutSectionService";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";

export default function AboutSection() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [aboutId, setAboutId] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    heroTitle: "",
    heroDescription: "",
    heroBtnText: "",
    heroBtnUrl: "",
    aboutTitle: "",
    aboutDescription: "",
    missionTitle: "",
    missionDescription: "",
    missionCards: [
      { title: "", description: "" },
      { title: "", description: "" },
      { title: "", description: "" },
    ],
  });

  const [section1Image, setSection1Image] = useState(null);
  const [section1ImagePreview, setSection1ImagePreview] = useState(null);
  const [existingSection1ImageUrl, setExistingSection1ImageUrl] =
    useState(null);
  const [removeSection1Image, setRemoveSection1Image] = useState(false);

  const [section2Image, setSection2Image] = useState(null);
  const [section2ImagePreview, setSection2ImagePreview] = useState(null);
  const [existingSection2ImageUrl, setExistingSection2ImageUrl] =
    useState(null);
  const [removeSection2Image, setRemoveSection2Image] = useState(false);

  const [customSections, setCustomSections] = useState([]);
  const [uploadingCustomSectionImageIndex, setUploadingCustomSectionImageIndex] = useState(null);
  const [activeAboutTab, setActiveAboutTab] = useState("content");
  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);
  const [expandedCustomSectionIndex, setExpandedCustomSectionIndex] = useState(null);

  // Load about data on component mount
  useEffect(() => {
    const loadAboutData = async () => {
      try {
        setLoading(true);
        const response = await getAbout();
        if (response && response.data && response.data.length > 0) {
          const about = response.data[0];
          setAboutId(about._id);
          setFormData({
            heroTitle: about.heroTitle || "",
            heroDescription: about.heroDescription || "",
            heroBtnText: about.heroBtnText ?? "",
            heroBtnUrl: about.heroBtnUrl ?? "",
            aboutTitle: about.aboutTitle || "",
            aboutDescription: about.aboutDescription || "",
            missionTitle: about.missionTitle || "",
            missionDescription: about.missionDescription || "",
            missionCards: about.missionCards || [
              { title: "", description: "" },
              { title: "", description: "" },
              { title: "", description: "" },
            ],
          });
          setExistingSection1ImageUrl(about.section1ImageUrl || null);
          setExistingSection2ImageUrl(about.section2ImageUrl || null);
          setRemoveSection1Image(false);
          setRemoveSection2Image(false);
          setCustomSections(
            Array.isArray(about.customSections)
              ? about.customSections.map((sec, i) => ({
                  order: typeof sec.order === "number" ? sec.order : i,
                  titleMain: sec.titleMain ?? "",
                  titleHighlight: sec.titleHighlight ?? "",
                  content: sec.content ?? "",
                  listItems: Array.isArray(sec.listItems)
                    ? sec.listItems
                    : typeof sec.listItems === "string"
                      ? sec.listItems.split(",").map((s) => s.trim()).filter(Boolean)
                      : [],
                  imageUrl: sec.imageUrl ?? "",
                  imagePublicId: sec.imagePublicId ?? "",
                  linkUrl: sec.linkUrl ?? "",
                  linkText: sec.linkText ?? "",
                }))
              : []
          );
        }
      } catch (err) {
        console.error("Failed to load about data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadAboutData();
  }, []);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle mission card change
  const handleMissionCardChange = (index, field, value) => {
    const updatedCards = [...formData.missionCards];
    updatedCards[index][field] = value;
    setFormData((prev) => ({
      ...prev,
      missionCards: updatedCards,
    }));
  };

  const addCustomSection = () => {
    setCustomSections((prev) => [
      {
        order: 0,
        titleMain: "",
        titleHighlight: "",
        content: "",
        listItems: [],
        imageUrl: "",
        imagePublicId: "",
        linkUrl: "",
        linkText: "",
      },
      ...(prev || []),
    ]);
    setExpandedCustomSectionIndex(0);
  };

  const updateCustomSection = (index, field, value) => {
    setCustomSections((prev) => {
      const sections = [...(prev || [])];
      if (sections[index]) sections[index] = { ...sections[index], [field]: value };
      return sections;
    });
  };

  const removeCustomSection = (index) => {
    setCustomSections((prev) => (prev || []).filter((_, i) => i !== index));
  };

  // Handle save
  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const customSectionsPayload = (customSections || []).map((sec, i) => ({
        order: i,
        titleMain: sec.titleMain ?? "",
        titleHighlight: sec.titleHighlight ?? "",
        content: sec.content ?? "",
        listItems: Array.isArray(sec.listItems) ? sec.listItems : (typeof sec.listItems === "string" ? sec.listItems.split(",").map((s) => s.trim()).filter(Boolean) : []),
        imageUrl: sec.imageUrl ?? "",
        imagePublicId: sec.imagePublicId ?? "",
        linkUrl: sec.linkUrl ?? "",
        linkText: sec.linkText ?? "",
      }));

      if (aboutId) {
        // Update existing
        await updateAbout(
          aboutId,
          formData,
          section1Image,
          section2Image,
          customSectionsPayload,
          {
            removeSection1Image,
            removeSection2Image,
          },
        );

        // Reload images to show uploaded ones
        const response = await getAbout();
        if (response && response.data && response.data.length > 0) {
          const about = response.data[0];
          setExistingSection1ImageUrl(about.section1ImageUrl || null);
          setExistingSection2ImageUrl(about.section2ImageUrl || null);
        }
        setRemoveSection1Image(false);
        setRemoveSection2Image(false);

        setSuccess("About data updated successfully!");
      } else {
        // Create new
        const response = await createAbout(
          formData,
          section1Image,
          section2Image,
          customSectionsPayload,
        );
        if (response && response.data) {
          setAboutId(response.data._id);
          setExistingSection1ImageUrl(response.data.section1ImageUrl || null);
          setExistingSection2ImageUrl(response.data.section2ImageUrl || null);
        }
        setRemoveSection1Image(false);
        setRemoveSection2Image(false);
        setSuccess("About data created successfully!");
      }

      setSection1Image(null);
      setSection1ImagePreview(null);
      setSection2Image(null);
      setSection2ImagePreview(null);

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save about data");
      console.error("Error saving about data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!aboutId) return;

    if (!confirm("Are you sure you want to delete this about data?")) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      await deleteAbout(aboutId);
      setSuccess("About data deleted successfully!");

      // Reset form
      setAboutId(null);
      setFormData({
        heroTitle: "",
        heroDescription: "",
        heroBtnText: "",
        heroBtnUrl: "",
        aboutTitle: "",
        aboutDescription: "",
        missionTitle: "",
        missionDescription: "",
        missionCards: [
          { title: "", description: "" },
          { title: "", description: "" },
          { title: "", description: "" },
        ],
      });
      setSection1Image(null);
      setSection1ImagePreview(null);
      setExistingSection1ImageUrl(null);
      setRemoveSection1Image(false);
      setSection2Image(null);
      setSection2ImagePreview(null);
      setExistingSection2ImageUrl(null);
      setRemoveSection2Image(false);
      setCustomSections([]);

      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to delete about data");
      console.error("Error deleting about data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeAboutTab !== "seo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.about;
          setSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load about SEO meta:", err);
      }
    };
    loadSeo();
  }, [activeAboutTab]);

  const saveSeoMeta = async () => {
    setSeoLoading(true);
    setSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta.about = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "About SEO meta saved." });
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
          About Page
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Edit page content (hero and about sections with their images) and optional custom sections below.
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div
          className="mb-4 p-4 rounded-md text-white"
          style={{ backgroundColor: colors.green[600] }}
        >
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          className="mb-4 p-4 rounded-md text-white"
          style={{ backgroundColor: colors.red[600] }}
        >
          {error}
        </div>
      )}

      {/* Tabs */}
      <div
        className="flex gap-2 mb-4 border-b"
        style={{ borderColor: colors.neutral[200] }}
      >
        {[
          { id: "content", label: "Content" },
          { id: "custom", label: "Custom sections" },
          { id: "seo", label: "SEO Meta" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveAboutTab(tab.id)}
            className="px-4 py-2.5 text-sm font-semibold rounded-t-lg border-b-2 -mb-px transition-colors uppercase"
            style={{
              borderColor: activeAboutTab === tab.id ? colors.blue[600] : "transparent",
              color: activeAboutTab === tab.id ? colors.blue[600] : colors.neutral[600],
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className="rounded-lg shadow-md p-6 space-y-8"
        style={{ backgroundColor: colors.background.white }}
      >
        {activeAboutTab === "content" && (
        <SectionCard
          title="Content"
        >
          <div className="space-y-10">
            {/* Hero section + Section 1 image */}
            <div className="space-y-4 pb-8 border-b" style={{ borderColor: colors.neutral[200] }}>
         
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">Title</label>
                    <input
                      type="text"
                      name="heroTitle"
                      value={formData.heroTitle}
                      onChange={handleInputChange}
                      placeholder="Discover our journey and what drives us"
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">Description</label>
                    <textarea
                      rows="8"
                      name="heroDescription"
                      value={formData.heroDescription}
                      onChange={handleInputChange}
                      placeholder="Short introductory description for the About page..."
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">Button Text</label>
                    <input
                      type="text"
                      name="heroBtnText"
                      value={formData.heroBtnText}
                      onChange={handleInputChange}
                      placeholder="e.g. Our Services"
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">Button Redirect URL</label>
                    <input
                      type="text"
                      name="heroBtnUrl"
                      value={formData.heroBtnUrl}
                      onChange={handleInputChange}
                      placeholder="e.g. /digital-services or https://..."
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-600">Hero image (Section 1)</label>
                  {existingSection1ImageUrl && !section1ImagePreview && (
                    <div className="mb-4 relative">
                      <div className="relative inline-block w-full max-w-md">
                        <Image
                          src={existingSection1ImageUrl}
                          alt="Section 1"
                          width={320}
                          height={180}
                          className="w-full h-44 object-cover rounded-md border-2"
                          style={{ borderColor: colors.primary[500] }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setExistingSection1ImageUrl(null);
                            setSection1Image(null);
                            setSection1ImagePreview(null);
                            setRemoveSection1Image(true);
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                        >
                          ✕
                        </button>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setSection1Image(file);
                            setRemoveSection1Image(false);
                            const reader = new FileReader();
                            reader.onloadend = () => setSection1ImagePreview(reader.result);
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }}
                          className="hidden"
                          id="section1-image-replace-input"
                        />
                        <label
                          htmlFor="section1-image-replace-input"
                          className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded cursor-pointer hover:bg-blue-700"
                        >
                          Replace
                        </label>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Current image</p>
                    </div>
                  )}
                  {(!existingSection1ImageUrl || section1ImagePreview) && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSection1Image(file);
                            setRemoveSection1Image(false);
                            const reader = new FileReader();
                            reader.onloadend = () => setSection1ImagePreview(reader.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="section1-image-input"
                      />
                      <label
                        htmlFor="section1-image-input"
                        className="block w-full px-4 py-3 border-2 border-dashed rounded-md cursor-pointer text-center"
                        style={{ borderColor: colors.neutral[300], backgroundColor: colors.background.lighter }}
                      >
                        <span className="text-sm font-medium">Click to upload or drag and drop</span>
                      </label>
                      {section1ImagePreview && (
                        <div className="mt-4 relative max-w-md">
                          <Image
                            src={section1ImagePreview}
                            alt="Preview"
                            width={320}
                            height={180}
                            className="w-full h-44 object-cover rounded-md border-2"
                            style={{ borderColor: colors.primary[500] }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setSection1Image(null);
                              setSection1ImagePreview(null);
                              if (!existingSection1ImageUrl) setRemoveSection1Image(true);
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                          >
                            ✕
                          </button>
                          <p className="text-xs text-slate-500 mt-2">New image preview</p>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-slate-500 mt-2">Shown in the hero area on the About page.</p>
                </div>
              </div>
            </div>

            {/* About section + Section 2 image */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold uppercase" style={{ color: colors.neutral[600] }}>Our Mission Section</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">About Title</label>
                    <input
                      type="text"
                      name="aboutTitle"
                      value={formData.aboutTitle}
                      onChange={handleInputChange}
                      placeholder="About Inflix IT"
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-600">About Description</label>
                    <textarea
                      rows="5"
                      name="aboutDescription"
                      value={formData.aboutDescription}
                      onChange={handleInputChange}
                      placeholder="Detailed description about the company..."
                      className="w-full px-4 py-2 rounded-md border"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2 text-slate-600">About section image (Section 2)</label>
                  {existingSection2ImageUrl && !section2ImagePreview && (
                    <div className="mb-4 relative">
                      <div className="relative inline-block w-full max-w-md">
                        <Image
                          src={existingSection2ImageUrl}
                          alt="Section 2"
                          width={320}
                          height={180}
                          className="w-full h-44 object-cover rounded-md border-2"
                          style={{ borderColor: colors.primary[500] }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setExistingSection2ImageUrl(null);
                            setSection2Image(null);
                            setSection2ImagePreview(null);
                            setRemoveSection2Image(true);
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                        >
                          ✕
                        </button>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setSection2Image(file);
                            setRemoveSection2Image(false);
                            const reader = new FileReader();
                            reader.onloadend = () => setSection2ImagePreview(reader.result);
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }}
                          className="hidden"
                          id="section2-image-replace-input"
                        />
                        <label
                          htmlFor="section2-image-replace-input"
                          className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded cursor-pointer hover:bg-blue-700"
                        >
                          Replace
                        </label>
                      </div>
                      <p className="text-xs text-slate-500 mt-2">Current image</p>
                    </div>
                  )}
                  {(!existingSection2ImageUrl || section2ImagePreview) && (
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSection2Image(file);
                            setRemoveSection2Image(false);
                            const reader = new FileReader();
                            reader.onloadend = () => setSection2ImagePreview(reader.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="hidden"
                        id="section2-image-input"
                      />
                      <label
                        htmlFor="section2-image-input"
                        className="block w-full px-4 py-3 border-2 border-dashed rounded-md cursor-pointer text-center"
                        style={{ borderColor: colors.neutral[300], backgroundColor: colors.background.lighter }}
                      >
                        <span className="text-sm font-medium">Click to upload or drag and drop</span>
                      </label>
                      {section2ImagePreview && (
                        <div className="mt-4 relative max-w-md">
                          <Image
                            src={section2ImagePreview}
                            alt="Preview"
                            width={320}
                            height={180}
                            className="w-full h-44 object-cover rounded-md border-2"
                            style={{ borderColor: colors.primary[500] }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setSection2Image(null);
                              setSection2ImagePreview(null);
                              if (!existingSection2ImageUrl) setRemoveSection2Image(true);
                            }}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                          >
                            ✕
                          </button>
                          <p className="text-xs text-slate-500 mt-2">New image preview</p>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-slate-500 mt-2">Shown in the About section on the About page.</p>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>
        )}

        {activeAboutTab === "custom" && (
        <SectionCard
          title="Custom sections"
          subtitle="Optional extra blocks that appear below the main About content. Click a card to expand and edit."
        >
          <div className="flex justify-end mb-4">
            <button
              type="button"
              onClick={addCustomSection}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md text-white cursor-pointer"
              style={{ backgroundColor: colors.blue[600] }}
            >
              <Plus size={18} /> Add section
            </button>
          </div>
          <div className="space-y-3">
            {(customSections || []).map((sec, index) => {
              const listItemsArray = Array.isArray(sec.listItems)
                ? sec.listItems
                : typeof sec.listItems === "string"
                  ? String(sec.listItems).split(",").map((s) => s.trim()).filter(Boolean)
                  : [];
              const isExpanded = expandedCustomSectionIndex === index;
              const summary = (sec.titleMain || sec.titleHighlight || sec.content || "").toString().trim().slice(0, 60);
              return (
              <div
                key={index}
                className="rounded-lg border overflow-hidden"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
              >
                <div
                  className="flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-opacity-90"
                  style={{ backgroundColor: isExpanded ? colors.neutral[100] : undefined }}
                  onClick={() => setExpandedCustomSectionIndex(isExpanded ? null : index)}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {isExpanded ? (
                      <ChevronDown size={18} style={{ color: colors.neutral[600], flexShrink: 0 }} />
                    ) : (
                      <ChevronRight size={18} style={{ color: colors.neutral[600], flexShrink: 0 }} />
                    )}
                    <span className="text-sm font-medium truncate" style={{ color: colors.neutral[700] }}>
                      {sec.titleMain?.trim() || sec.titleHighlight?.trim() || `Section ${index + 1}`}
                    </span>
                    {summary && !isExpanded && (
                      <span className="text-xs truncate hidden sm:inline" style={{ color: colors.neutral[500] }}>
                        — {summary}{summary.length >= 60 ? "…" : ""}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!window.confirm("Are you sure you want to delete this custom section?")) return;
                      removeCustomSection(index);
                      if (expandedCustomSectionIndex === index) setExpandedCustomSectionIndex(null);
                      else if (expandedCustomSectionIndex > index) setExpandedCustomSectionIndex(expandedCustomSectionIndex - 1);
                    }}
                    className="text-red-600 hover:underline text-sm flex items-center gap-1 shrink-0 p-1"
                  >
                    <Trash size={14} /> Remove
                  </button>
                </div>
                {isExpanded && (
                <div className="p-4 pt-0 space-y-3 border-t" style={{ borderColor: colors.neutral[200] }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[500] }}>
                      Heading part 1
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Our Values"
                      value={sec.titleMain ?? ""}
                      onChange={(e) => updateCustomSection(index, "titleMain", e.target.value)}
                      className="w-full border rounded-md px-2 py-1.5 text-sm"
                      style={{ borderColor: colors.neutral[200] }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[500] }}>
                      Heading part 2 (highlight)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Excellence"
                      value={sec.titleHighlight ?? ""}
                      onChange={(e) => updateCustomSection(index, "titleHighlight", e.target.value)}
                      className="w-full border rounded-md px-2 py-1.5 text-sm"
                      style={{ borderColor: colors.neutral[200] }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[500] }}>
                    Content (paragraph)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Section body text..."
                    value={sec.content ?? ""}
                    onChange={(e) => updateCustomSection(index, "content", e.target.value)}
                    className="w-full border rounded-md px-2 py-1.5 text-sm"
                    style={{ borderColor: colors.neutral[200] }}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold" style={{ color: colors.neutral[500] }}>
                      List items (optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => updateCustomSection(index, "listItems", [...listItemsArray, ""])}
                      className="flex items-center gap-1 text-sm font-medium cursor-pointer text-blue-600 hover:underline"
                    >
                      <Plus size={14} /> Add item
                    </button>
                  </div>
                  {listItemsArray.length === 0 ? (
                    <p className="text-sm py-2" style={{ color: colors.neutral[500] }}>No list items. Click &ldquo;Add item&rdquo; to add one.</p>
                  ) : (
                    <ul className="space-y-2">
                      {listItemsArray.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => {
                              const next = [...listItemsArray];
                              next[itemIndex] = e.target.value;
                              updateCustomSection(index, "listItems", next);
                            }}
                            placeholder="List item text"
                            className="flex-1 border rounded-md px-2 py-1.5 text-sm"
                            style={{ borderColor: colors.neutral[200] }}
                          />
                          <button
                            type="button"
                            onClick={() => updateCustomSection(index, "listItems", listItemsArray.filter((_, i) => i !== itemIndex))}
                            className="p-2 rounded-md border text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                            style={{ borderColor: colors.neutral[200] }}
                            title="Remove item"
                          >
                            <Trash size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div
                  className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[500] }}>
                      Section image (optional)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          setUploadingCustomSectionImageIndex(index);
                          setError(null);
                          const { url, publicId } = await uploadImageApi(file);
                          updateCustomSection(index, "imageUrl", url);
                          updateCustomSection(index, "imagePublicId", publicId);
                        } catch (err) {
                          setError(err?.message || "Image upload failed");
                        } finally {
                          setUploadingCustomSectionImageIndex(null);
                          e.target.value = "";
                        }
                      }}
                      disabled={uploadingCustomSectionImageIndex === index}
                      className="block w-full text-sm border rounded-md px-2 py-1.5"
                      style={{ borderColor: colors.neutral[200], color: colors.neutral[500] }}
                    />
                    {uploadingCustomSectionImageIndex === index && (
                      <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
                        Uploading...
                      </p>
                    )}
                    {sec.imageUrl && (
                      <div className="mt-2 flex items-center gap-3">
                        <img
                          src={sec.imageUrl}
                          alt="Section"
                          className="max-h-20 rounded border object-cover"
                          style={{ borderColor: colors.neutral[200] }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            updateCustomSection(index, "imageUrl", "");
                            updateCustomSection(index, "imagePublicId", "");
                          }}
                          className="text-sm hover:underline"
                          style={{ color: colors.blue[600] }}
                        >
                          Remove image
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                </div>
                )}
              </div>
            );
            })}
          </div>
          {(!customSections || customSections.length === 0) && (
            <p className="text-slate-500 text-sm py-4">
              No custom sections. Click &ldquo;Add section&rdquo; to add one.
            </p>
          )}
        </SectionCard>
        )}

        {activeAboutTab === "seo" && (
          <section
            className="border rounded-lg p-6 space-y-4"
            style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
          >
            <h3 className="text-lg font-semibold uppercase" style={{ color: colors.text.primary }}>
              About Page – SEO Meta
            </h3>
            <p className="text-sm" style={{ color: colors.neutral[500] }}>
              Override the meta title and description for <code>/about</code>.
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
                  placeholder="Custom title for About page"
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
                  placeholder="Custom description for About page"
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

        {activeAboutTab !== "seo" && (
        <div className="pt-4 flex gap-4">
          <button
            onClick={handleSaveChanges}
            disabled={loading}
            className="px-6 py-2 rounded-md font-semibold text-white cursor-pointer transition-colors disabled:opacity-50"
            style={{ backgroundColor: colors.blue[600] }}
            onMouseEnter={(e) => {
              if (!loading)
                e.currentTarget.style.backgroundColor = colors.blue[500];
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.blue[600];
            }}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
        )}
      </div>
    </div>
  );
}

function SectionCard({ title, subtitle, children }) {
  return (
    <section className="border border-slate-200 rounded-lg p-5 space-y-4">
      <div>
        <h3
          className="text-lg font-semibold flex items-center gap-2"
          style={{ color: colors.text.primary }}
        >
          <span
            className="inline-block w-1 h-5 rounded-full"
            style={{ backgroundColor: colors.blue[600] }}
          />
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-600 max-w-2xl">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  );
}
