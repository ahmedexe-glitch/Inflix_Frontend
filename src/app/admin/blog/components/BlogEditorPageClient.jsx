"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import colors from "@/config/colorConfig";
import { verifyAdminToken } from "@/app/login/services/loginApi";
import {
  getBlogById,
  getBlogCategories,
  createBlog,
  updateBlog,
  uploadBlockImage,
} from "@/app/admin/sections/BlogSection/services/blogSectionService";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";
import { Plus, Trash, GripVertical, ChevronUp, ChevronDown, Upload, X } from "lucide-react";
import { MdAddPhotoAlternate } from "react-icons/md";
import TinyEditor from "@/app/admin/components/TinyEditor";
import { ROW_LAYOUT_OPTIONS } from "@/app/admin/sections/ServicesSection/components/constants";

function getColumnCount(rowLayout) {
  return (rowLayout || "100").split("/").length;
}
function getColumnLabel(rowLayout) {
  const count = getColumnCount(rowLayout);
  return `${count} column${count > 1 ? "s" : ""}`;
}

/** Same as custom sections: no state update on keystroke (only on blur) so cursor doesn't jump. Uses TinyEditor (TinyMCE) for both create and edit. */
function BlogTextBlockEditor({ block, rowIndex, colIndex, blockIndex, updateBlock }) {
  const [localBody, setLocalBody] = useState(block?.body ?? "");
  const contentRef = useRef(block?.body ?? "");
  const blockKey = block?._key ?? `block-${rowIndex}-${colIndex}-${blockIndex}`;

  useEffect(() => {
    const initial = block?.body ?? "";
    setLocalBody(initial);
    contentRef.current = initial;
  }, [blockKey]);

  const handleChange = useCallback((newContent) => {
    const next = newContent ?? "";
    contentRef.current = next;
    setLocalBody(next);
  }, []);

  const handleBlur = useCallback((newContent) => {
    const content = newContent ?? contentRef.current ?? "";
    contentRef.current = content;
    setLocalBody(content);
    updateBlock(rowIndex, colIndex, blockIndex, { body: content });
  }, [rowIndex, colIndex, blockIndex, updateBlock]);

  return (
    <div className="min-w-0 max-w-full overflow-visible">
      <TinyEditor
        value={localBody}
        setValue={handleChange}
        onBlur={() => handleBlur()}
      />
    </div>
  );
}

function blockKey() {
  return `block-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function withKeysForBlocks(blocks, prefix = "") {
  return (blocks || []).map((b, i) => ({
    ...b,
    _key: b._key || (prefix ? `${prefix}-${i}` : blockKey()),
  }));
}

function stripContentRowsKeys(rows) {
  return (rows || []).map((row) => ({
    rowLayout: row.rowLayout || "100",
    columns: (row.columns || []).map((col) => ({
      blocks: (col.blocks || []).map(({ _key, ...rest }) => rest),
    })),
  }));
}

/** Migrate flat blocks + blocksLayout to a single content row. */
function blocksToContentRows(blocks, blocksLayout) {
  const layout =
    blocksLayout === "double" ? "50/50" : blocksLayout === "triple" ? "33/33/33" : "100";
  const colCount = getColumnCount(layout);
  const columns = Array.from({ length: colCount }, (_, colIndex) => ({
    blocks: (blocks || [])
      .map((b, i) => (i % colCount === colIndex ? b : null))
      .filter(Boolean)
      .map((b) => ({
        ...b,
        type: b.type || "text",
        image: b.type === "image" ? (b.image ?? null) : null,
        imageAlt: b.type === "image" ? (b.imageAlt ?? "") : "",
        imageWidth: b.imageWidth ?? null,
        imageHeight: b.imageHeight ?? null,
        body: b.type === "text" ? (b.body ?? "") : "",
      })),
  }));
  return [{ rowLayout: layout, columns }];
}

/** Derive a URL slug from title for SEO key when backend does not return slug. */
function slugify(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function BlogEditorPageClient({ mode = "create", blogId = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [contentRows, setContentRows] = useState(() => [
    { rowLayout: "100", columns: [{ blocks: withKeysForBlocks([{ type: "text", body: "" }, { type: "image", image: null, imageAlt: "", imageWidth: null, imageHeight: null }]) }] },
  ]);
  const [showLayoutPicker, setShowLayoutPicker] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const fileInputRefs = useRef({});
  const [blogSlug, setBlogSlug] = useState("");
  const [blogSeoMeta, setBlogSeoMeta] = useState({
    title: "",
    description: "",
    customSchema: "",
  });
  const [faqs, setFaqs] = useState([{ question: "", answer: "" }]);
  const [activeTab, setActiveTab] = useState("content");
  const [thumbnailImage, setThumbnailImage] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [thumbnailAlt, setThumbnailAlt] = useState("");
  const [thumbnailWidth, setThumbnailWidth] = useState("");
  const [thumbnailHeight, setThumbnailHeight] = useState("");
  const thumbnailInputRef = useRef(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("adminToken");
      const loggedIn = localStorage.getItem("isLoggedIn");
      if (!token || loggedIn !== "true") {
        router.push("/login");
        return;
      }
      const result = await verifyAdminToken();
      if (!result?.success) {
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("adminId");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminRole");
        router.push("/login");
        return;
      }
      setIsAuthenticated(true);
      setAuthChecking(false);
    };

    checkAuth();
  }, [router]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const loadEditorData = async () => {
      try {
        setInitialLoading(true);
        setError(null);

        const [cats, blog] = await Promise.all([
          getBlogCategories().catch(() => []),
          isEdit && blogId ? getBlogById(blogId) : Promise.resolve(null),
        ]);

        const toLower = (s) => String(s).trim().toLowerCase();
        const categoryList = (Array.isArray(cats) ? cats : []).map(toLower).filter(Boolean);
        if (isEdit && blog) {
          const blogCats = Array.isArray(blog.categories) && blog.categories.length > 0
            ? blog.categories.map(toLower).filter(Boolean)
            : blog.category && String(blog.category).trim()
              ? [toLower(blog.category)]
              : [];
          const mergedList = [...new Set([...categoryList, ...blogCats])].filter(Boolean).sort();
          setCategories(mergedList);
          setSelectedCategories(blogCats);
        } else {
          setCategories(categoryList);
          setSelectedCategories([]);
        }

        if (isEdit) {
          if (!blog) {
            setError("Blog not found");
            return;
          }
          const slugForSeo = blog.slug || slugify(blog.title || "");
          setBlogSlug(blog.slug || slugForSeo || "");
          setTitle(blog.title || "");
          setAuthor(blog.author != null ? String(blog.author) : "");
          setThumbnailImage(blog.image || blog.imageUrl || "");
          setThumbnailAlt(blog.imageAlt != null ? String(blog.imageAlt) : "");
          setThumbnailWidth(blog.imageWidth != null && blog.imageWidth !== "" ? String(blog.imageWidth) : "");
          setThumbnailHeight(blog.imageHeight != null && blog.imageHeight !== "" ? String(blog.imageHeight) : "");

          if (Array.isArray(blog.contentRows) && blog.contentRows.length > 0) {
            const rowsWithKeys = blog.contentRows.map((row, ri) => ({
              rowLayout: row.rowLayout || "100",
              columns: (row.columns || []).map((col, ci) => ({
                blocks: withKeysForBlocks(col.blocks || [], `blog-${blog._id}-${ri}-${ci}`),
              })),
            }));
            setContentRows(rowsWithKeys);
          } else {
            const raw = Array.isArray(blog.blocks) ? blog.blocks : [];
            const loadedBlocks =
              raw.length > 0
                ? raw.map((b) =>
                    b.type === "image"
                      ? { type: "image", image: b.image ?? null, imageAlt: b.imageAlt != null ? String(b.imageAlt) : "", imageWidth: b.imageWidth ?? null, imageHeight: b.imageHeight ?? null }
                      : { type: "text", body: b.body != null ? String(b.body) : "" }
                  )
                : [{ type: "text", body: "" }, { type: "image", image: null, imageAlt: "", imageWidth: null, imageHeight: null }];
            const rows = blocksToContentRows(loadedBlocks, blog.blocksLayout && ["single", "double", "triple"].includes(blog.blocksLayout) ? blog.blocksLayout : "single");
            const rowsWithKeys = rows.map((row, ri) => ({
              ...row,
              columns: row.columns.map((col, ci) => ({
                blocks: withKeysForBlocks(col.blocks, `blog-${blog._id}-${ri}-${ci}`),
              })),
            }));
            setContentRows(rowsWithKeys);
          }

          if (slugForSeo) {
            getSeoMeta()
              .then((res) => {
                if (!res?.success || !res?.data?.dynamicPageMeta) return;
                const key = `blog:${slugForSeo}`;
                const stored = res.data.dynamicPageMeta[key] || {};
                let customSchema = typeof stored.customSchema === "string" ? stored.customSchema : "";
                if (!customSchema && stored.jsonLd && typeof stored.jsonLd === "object" && (stored.jsonLd.headline || stored.jsonLd.name)) {
                  try {
                    customSchema = JSON.stringify({
                      "@context": "https://schema.org",
                      "@type": "Article",
                      headline: stored.jsonLd.headline || stored.jsonLd.name,
                      ...(stored.jsonLd.description && { description: stored.jsonLd.description }),
                      ...(stored.jsonLd.image && { image: stored.jsonLd.image }),
                      ...(stored.jsonLd.datePublished && { datePublished: stored.jsonLd.datePublished }),
                      ...(stored.jsonLd.dateModified && { dateModified: stored.jsonLd.dateModified }),
                      ...(stored.jsonLd.author && { author: { "@type": "Person", name: stored.jsonLd.author } }),
                    }, null, 2);
                  } catch (_) {}
                }
                setBlogSeoMeta({
                  title: stored.title ?? "",
                  description: stored.description ?? "",
                  customSchema,
                });
              })
              .catch(() => setBlogSeoMeta({ title: "", description: "", customSchema: "" }));
          } else {
            setBlogSeoMeta({ title: "", description: "", customSchema: "" });
          }
          const rawFaq = Array.isArray(blog.faq) ? blog.faq : [];
          setFaqs(
            rawFaq.length > 0
              ? rawFaq.map((f) => ({
                  question: f.question != null ? String(f.question) : "",
                  answer: f.answer != null ? String(f.answer) : "",
                }))
              : [{ question: "", answer: "" }],
          );
        } else {
          setBlogSlug("");
          setBlogSeoMeta({ title: "", description: "", customSchema: "" });
          setFaqs([{ question: "", answer: "" }]);
        }
      } catch (err) {
        setError(err?.message || "Failed to load editor");
      } finally {
        setInitialLoading(false);
      }
    };

    loadEditorData();
  }, [isAuthenticated, isEdit, blogId]);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const addRowWithLayout = (rowLayout) => {
    const colCount = getColumnCount(rowLayout);
    const columns = Array.from({ length: colCount }, () => ({ blocks: [] }));
    setContentRows((prev) => [...prev, { rowLayout, columns }]);
    setShowLayoutPicker(false);
  };

  const removeRow = (rowIndex) => {
    setContentRows((prev) => prev.filter((_, i) => i !== rowIndex));
  };

  const updateBlock = (rowIndex, colIndex, blockIndex, updates) => {
    setContentRows((prev) => {
      const row = prev[rowIndex];
      if (!row?.columns?.[colIndex]?.blocks?.[blockIndex]) return prev;
      const nextCols = row.columns.map((col, ci) => {
        if (ci !== colIndex) return col;
        return {
          ...col,
          blocks: col.blocks.map((b, bi) => (bi === blockIndex ? { ...b, ...updates } : b)),
        };
      });
      return prev.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    });
  };

  const addBlock = (rowIndex, colIndex, type) => {
    setContentRows((prev) => {
      const row = prev[rowIndex];
      if (!row?.columns?.[colIndex]) return prev;
      const newBlock =
        type === "image"
          ? { type: "image", image: null, imageAlt: "", imageWidth: null, imageHeight: null, _key: blockKey() }
          : { type: "text", body: "", _key: blockKey() };
      const nextCols = row.columns.map((col, ci) =>
        ci === colIndex ? { ...col, blocks: [...(col.blocks || []), newBlock] } : col
      );
      return prev.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    });
  };

  const removeBlock = (rowIndex, colIndex, blockIndex) => {
    setContentRows((prev) => {
      const row = prev[rowIndex];
      if (!row?.columns?.[colIndex]) return prev;
      const nextCols = row.columns.map((col, ci) =>
        ci === colIndex ? { ...col, blocks: (col.blocks || []).filter((_, bi) => bi !== blockIndex) } : col
      );
      return prev.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    });
  };

  const handleImageBlockClick = (rowIndex, colIndex, blockIndex) => {
    const input = fileInputRefs.current[`${rowIndex}-${colIndex}-${blockIndex}`];
    if (input) input.click();
  };

  const handleImageBlockFileChange = async (rowIndex, colIndex, blockIndex, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      setSaving(true);
      const { url } = await uploadBlockImage(file);
      updateBlock(rowIndex, colIndex, blockIndex, { image: url });
    } catch (err) {
      setError(err?.message || "Image upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleThumbnailFileChange = (e) => {
    const file = e.target.files?.[0];
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    if (file) {
      setThumbnailFile(file);
      setThumbnailPreview(URL.createObjectURL(file));
      setThumbnailImage("");
    } else {
      setThumbnailFile(null);
      setThumbnailPreview(null);
    }
    e.target.value = "";
  };

  const clearThumbnail = () => {
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnailFile(null);
    setThumbnailPreview(null);
    setThumbnailImage("");
    setThumbnailAlt("");
    setThumbnailWidth("");
    setThumbnailHeight("");
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = "";
  };

  const validateForm = () => {
    if (!title.trim()) {
      setError("Title is required");
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    setError(null);
    if (!validateForm()) return;

    try {
      setSaving(true);
      const payload = {
        title,
        author: author.trim() || "",
        categories: Array.isArray(selectedCategories)
          ? selectedCategories.map((c) => String(c).trim().toLowerCase()).filter(Boolean)
          : [],
        layout: "image-left",
        body: "",
        blocksLayout: "single",
        blocks: [],
        contentRows: stripContentRowsKeys(contentRows),
        faq: faqs
          .map((f) => ({
            question: String(f.question ?? "").trim(),
            answer: String(f.answer ?? "").trim(),
          }))
          .filter((f) => f.question !== "" || f.answer !== ""),
        image: thumbnailFile ? undefined : (thumbnailImage || undefined),
        imageAlt: thumbnailAlt.trim() || "",
        imageWidth: thumbnailWidth.trim() ? Number(thumbnailWidth) : null,
        imageHeight: thumbnailHeight.trim() ? Number(thumbnailHeight) : null,
      };

      const imageFileToSend = thumbnailFile || null;
      let savedSlug = blogSlug;
      if (isEdit && blogId) {
        const updated = await updateBlog(blogId, payload, imageFileToSend);
        if (updated?.slug) savedSlug = updated.slug;
        else if (!savedSlug && title) savedSlug = slugify(title);
        setSuccessMessage("Blog updated successfully!");
      } else {
        const created = await createBlog(payload, imageFileToSend);
        if (created?.slug) savedSlug = created.slug;
        else if (title) savedSlug = slugify(title);
        setSuccessMessage("Blog created successfully!");
      }

      if (savedSlug) {
        try {
          const res = await getSeoMeta();
          if (res?.success && res?.data) {
            const d = res.data;
            const dynamicPageMeta = (d.dynamicPageMeta && typeof d.dynamicPageMeta === "object") ? { ...d.dynamicPageMeta } : {};
            dynamicPageMeta[`blog:${savedSlug}`] = {
              title: blogSeoMeta.title || "",
              description: blogSeoMeta.description || "",
              customSchema: typeof blogSeoMeta.customSchema === "string" ? blogSeoMeta.customSchema.trim() : "",
            };
            const pageMeta = (d.pageMeta && typeof d.pageMeta === "object") ? d.pageMeta : {};
            const jl = d.jsonLd && typeof d.jsonLd === "object" ? d.jsonLd : {};
            await updateSeoMeta({
              defaultTitle: d.defaultTitle ?? "",
              defaultDescription: d.defaultDescription ?? "",
              pageMeta,
              dynamicPageMeta,
              jsonLd: {
                enabled: jl.enabled !== false,
                business: jl.business,
                website: jl.website,
              },
            });
          }
        } catch (seoErr) {
          console.error("Failed to save blog SEO meta:", seoErr);
        }
      }

      setTimeout(() => router.push("/admin?section=blog"), 500);
    } catch (err) {
      setError(err?.message || "Failed to save blog");
    } finally {
      setSaving(false);
    }
  };

  const handleBackToList = () => {
    router.push("/admin?section=blog");
  };

  if (authChecking || initialLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.light }}>
        <p style={{ color: colors.neutral[600] }}>
          {authChecking ? "Verifying credentials..." : "Loading editor..."}
        </p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: colors.background.light }}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>
              {isEdit ? "Edit Blog" : "Create New Blog"}
            </h1>
            <p className="text-sm mt-1" style={{ color: colors.neutral[500] }}>
              Manage blog content in a dedicated page editor.
            </p>
          </div>
          <button
            type="button"
            onClick={handleBackToList}
            className="px-4 py-2 rounded-lg font-medium border cursor-pointer"
            style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
          >
            Back to blog list
          </button>
        </div>

        {successMessage && (
          <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
            <div className="p-4 rounded-lg text-white" style={{ backgroundColor: colors.green[600] }}>
              {successMessage}
            </div>
          </div>
        )}

        {error && (
          <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
            <div className="p-4 rounded-lg text-white" style={{ backgroundColor: colors.red[600] }}>
              {error}
            </div>
          </div>
        )}

        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: colors.background.white }}>
          <div className="flex border-b" style={{ borderColor: colors.neutral[200] }}>
            <button
              type="button"
              onClick={() => setActiveTab("content")}
              className="px-5 py-4 font-medium transition-colors border-b-2 -mb-px"
              style={{
                color: activeTab === "content" ? (colors.primary?.main || colors.blue?.[600]) : colors.neutral[500],
                borderColor: activeTab === "content" ? (colors.primary?.main || colors.blue?.[600]) : "transparent",
              }}
            >
              Content
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("faq")}
              className="px-5 py-4 font-medium transition-colors border-b-2 -mb-px"
              style={{
                color: activeTab === "faq" ? (colors.primary?.main || colors.blue?.[600]) : colors.neutral[500],
                borderColor: activeTab === "faq" ? (colors.primary?.main || colors.blue?.[600]) : "transparent",
              }}
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("thumbnail")}
              className="px-5 py-4 font-medium transition-colors border-b-2 -mb-px"
              style={{
                color: activeTab === "thumbnail" ? (colors.primary?.main || colors.blue?.[600]) : colors.neutral[500],
                borderColor: activeTab === "thumbnail" ? (colors.primary?.main || colors.blue?.[600]) : "transparent",
              }}
            >
              Thumbnail
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("schema")}
              className="px-5 py-4 font-medium transition-colors border-b-2 -mb-px"
              style={{
                color: activeTab === "schema" ? (colors.primary?.main || colors.blue?.[600]) : colors.neutral[500],
                borderColor: activeTab === "schema" ? (colors.primary?.main || colors.blue?.[600]) : "transparent",
              }}
            >
              Schema / Meta
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-6">
        {activeTab === "content" && (
          <>
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.neutral[500] }}>
              Blog Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter blog title"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none"
              style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: colors.neutral[500] }}>
              Author
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. John Smith"
              className="w-full border rounded-lg px-4 py-3 focus:outline-none"
              style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
            />
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-2" style={{ color: colors.neutral[800] }}>
              Content blocks <span className="text-red-500">*</span>
            </h3>
            <div className="space-y-4">
              {contentRows.map((row, rowIndex) => {
                const colCount = getColumnCount(row.rowLayout);
                const parts = (row.rowLayout || "100").split("/").map(Number);
                const total = parts.reduce((a, b) => a + b, 0);
                const rowHasTextBlock = (row.columns || []).some((c) => (c.blocks || []).some((b) => b.type === "text"));
                return (
                  <div key={rowIndex} className={`rounded-lg border bg-white ${rowHasTextBlock ? "overflow-visible" : "overflow-hidden"}`} style={{ borderColor: colors.neutral[200] }}>
                    <div
                      className="flex items-center gap-2 px-4 py-2.5 border-b"
                      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background?.light ?? "#fafafa" }}
                    >
                      <GripVertical size={18} style={{ color: colors.neutral[500] }} className="cursor-grab shrink-0" />
                      <span className="text-sm font-semibold" style={{ color: colors.neutral[800] }}>Row {rowIndex + 1}</span>
                      <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: "#eff6ff", color: colors.blue?.[700] ?? colors.primary?.main }}>{getColumnLabel(row.rowLayout)}</span>
                      <button type="button" onClick={() => removeRow(rowIndex)} className="ml-auto p-1.5 rounded text-red-500 hover:bg-red-50 shrink-0" title="Delete row"><Trash size={16} /></button>
                    </div>
                    <div className="grid gap-0" style={{ gridTemplateColumns: parts.map((p) => `${p}fr`).join(" ") }}>
                      {(row.columns || []).slice(0, colCount).map((col, colIndex) => {
                        const colHasTextBlock = (col.blocks || []).some((b) => b.type === "text");
                        return (
                        <div
                          key={colIndex}
                          className={`p-4 space-y-4 min-h-[120px] min-w-0 ${colHasTextBlock ? "overflow-visible" : "overflow-hidden"}`}
                          style={{ borderRight: colIndex < colCount - 1 ? `1px solid ${colors.neutral[200]}` : "none" }}
                        >
                          {(!col.blocks || col.blocks.length === 0) && (
                            <div className="flex flex-wrap gap-2 justify-center py-6">
                              <button type="button" onClick={() => addBlock(rowIndex, colIndex, "text")} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium" style={{ borderColor: colors.blue?.[400] ?? "#4A90E2", color: colors.blue?.[700] ?? colors.primary?.main, backgroundColor: "#f0f5ff" }}>
                                <Plus size={14} /> Add Text
                              </button>
                              <button type="button" onClick={() => addBlock(rowIndex, colIndex, "image")} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium" style={{ borderColor: colors.blue?.[400] ?? "#4A90E2", color: colors.blue?.[700] ?? colors.primary?.main, backgroundColor: "#f0f5ff" }}>
                                <Plus size={14} /> Add Image
                              </button>
                            </div>
                          )}
                          {(col.blocks || []).map((block, blockIndex) => (
                            <div key={block._key ?? blockIndex} className={`rounded-lg border bg-white ${block.type === "text" ? "overflow-visible" : "overflow-hidden"}`} style={{ borderColor: colors.neutral[200] }}>
                              <div className="flex items-center gap-2 px-3 py-2 border-b" style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] ?? "#fafafa" }}>
                                <GripVertical size={16} style={{ color: colors.neutral[400] }} className="cursor-grab shrink-0" />
                                <span className="text-sm font-medium" style={{ color: colors.neutral[700] }}>{block.type === "image" ? "Image Block" : "Text Block"}</span>
                                <div className="ml-auto flex items-center gap-0.5 shrink-0">
                                  <button type="button" className="p-1.5 rounded hover:bg-neutral-200" title="Move up"><ChevronUp size={16} style={{ color: colors.neutral[500] }} /></button>
                                  <button type="button" className="p-1.5 rounded hover:bg-neutral-200" title="Move down"><ChevronDown size={16} style={{ color: colors.neutral[500] }} /></button>
                                  <button type="button" onClick={() => removeBlock(rowIndex, colIndex, blockIndex)} className="p-1.5 rounded text-red-500 hover:bg-red-50" title="Remove block"><Trash size={16} /></button>
                                </div>
                              </div>
                              {block.type === "image" ? (
                                <div className="p-4">
                                  <input ref={(el) => { fileInputRefs.current[`${rowIndex}-${colIndex}-${blockIndex}`] = el; }} type="file" accept="image/png,image/jpeg,image/jpg,image/gif" className="hidden" onChange={(e) => handleImageBlockFileChange(rowIndex, colIndex, blockIndex, e)} />
                                  <button type="button" onClick={() => handleImageBlockClick(rowIndex, colIndex, blockIndex)} disabled={saving} className="w-full min-h-[200px] flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed cursor-pointer hover:bg-slate-50 transition-colors py-8 px-4 disabled:opacity-50" style={{ borderColor: colors.neutral[300], color: colors.neutral[500] }}>
                                    {block.image ? (
                                      <div className="relative w-full max-h-[280px] flex items-center justify-center rounded overflow-hidden bg-neutral-100">
                                        <Image src={block.image} alt={block.imageAlt || ""} width={400} height={280} className="object-contain max-h-[280px] w-auto" unoptimized={!!(block.image?.startsWith("http") && !block.image?.includes("res.cloudinary.com"))} />
                                      </div>
                                    ) : (
                                      <><Upload size={40} style={{ color: colors.neutral[400] }} /><span className="text-sm font-medium">Click to upload an image</span><span className="text-xs">PNG, JPG, GIF up to 10MB</span></>
                                    )}
                                  </button>
                                  {block.image && (
                                    <div className="mt-3 space-y-2">
                                      <div>
                                        <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Alt text</label>
                                        <input type="text" value={block.imageAlt ?? ""} onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageAlt: e.target.value })} placeholder="Describe the image" className="w-full border rounded px-2 py-1.5 text-sm" style={{ borderColor: colors.neutral[200] }} />
                                      </div>
                                      <div className="flex gap-2">
                                        <div className="flex-1">
                                          <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Width (px)</label>
                                          <input type="number" min={0} value={block.imageWidth ?? ""} onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageWidth: e.target.value ? Number(e.target.value) : null })} placeholder="e.g. 800" className="w-full border rounded px-2 py-1.5 text-sm" style={{ borderColor: colors.neutral[200] }} />
                                        </div>
                                        <div className="flex-1">
                                          <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Height (px)</label>
                                          <input type="number" min={0} value={block.imageHeight ?? ""} onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageHeight: e.target.value ? Number(e.target.value) : null })} placeholder="e.g. 600" className="w-full border rounded px-2 py-1.5 text-sm" style={{ borderColor: colors.neutral[200] }} />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="p-3">
                                  <BlogTextBlockEditor block={block} rowIndex={rowIndex} colIndex={colIndex} blockIndex={blockIndex} updateBlock={updateBlock} />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      );
                      })}
                    </div>
                  </div>
                );
              })}

              {showLayoutPicker && (
                <div className="rounded-xl border-2 p-5 bg-white" style={{ borderColor: colors.blue?.[300] ?? "#93c5fd", backgroundColor: "#f8faff" }}>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-sm" style={{ color: colors.blue?.[700] ?? colors.primary?.main }}>Select Row Layout</h3>
                    <button type="button" onClick={() => setShowLayoutPicker(false)} className="p-1.5 rounded-lg hover:bg-white" style={{ color: colors.neutral[500] }}><X size={18} /></button>
                  </div>
                  <p className="text-xs mb-4" style={{ color: colors.neutral[600] }}>Divide into columns. Select a layout:</p>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {ROW_LAYOUT_OPTIONS.map((opt) => {
                      const cols = opt.value.split("/").map(Number);
                      const tot = cols.reduce((a, b) => a + b, 0);
                      return (
                        <button key={opt.value} type="button" onClick={() => addRowWithLayout(opt.value)} className="flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors cursor-pointer hover:border-blue-400" style={{ borderColor: colors.neutral[200], backgroundColor: "white" }}>
                          <div className="flex w-full gap-1 h-10">
                            {cols.map((col, ci) => (
                              <div key={ci} className="rounded" style={{ flex: col / tot, backgroundColor: colors.neutral[300] }} />
                            ))}
                          </div>
                          <span className="text-[11px] font-medium whitespace-nowrap" style={{ color: colors.neutral[600] }}>{opt.label.replace(/\//g, " / ")}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {!showLayoutPicker && (
                <button
                  type="button"
                  onClick={() => setShowLayoutPicker(true)}
                  className="w-full py-5 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-colors hover:border-blue-400 hover:bg-blue-50/30"
                  style={{ borderColor: colors.neutral[300], color: colors.neutral[600] }}
                >
                  <Plus size={20} /> Add Content Row
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-2" style={{ color: colors.neutral[500] }}>
              Categories (select multiple)
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {[...new Set(categories)].sort().map((c) => {
                const isChecked = selectedCategories.includes(c);
                return (
                  <label
                    key={c}
                    className="inline-flex items-center gap-1.5 cursor-pointer px-2.5 py-1.5 rounded-md border text-xs"
                    style={{
                      borderColor: isChecked ? colors.primary.main : colors.neutral[200],
                      backgroundColor: isChecked ? `${colors.primary.main}15` : "transparent",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        setSelectedCategories((prev) =>
                          prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c].sort()
                        );
                      }}
                      className="rounded"
                    />
                    <span style={{ color: colors.text.primary }}>{c}</span>
                  </label>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name"
                className="border rounded-md px-2.5 py-1.5 text-xs focus:outline-none max-w-xs"
                style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
              />
              <button
                type="button"
                onClick={() => {
                  const name = newCategoryName.trim().toLowerCase();
                  if (!name) return;
                  setCategories((prev) => {
                    if (prev.includes(name)) return prev;
                    return [...prev, name].sort();
                  });
                  setSelectedCategories((prev) => (prev.includes(name) ? prev : [...prev, name].sort()));
                  setNewCategoryName("");
                }}
                className="px-2.5 py-1.5 rounded-md font-medium text-white text-xs"
                style={{ backgroundColor: colors.primary.main }}
              >
                Add category
              </button>
            </div>
          </div>
          </>
        )}

        {activeTab === "thumbnail" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-1" style={{ color: colors.text.primary }}>Cover / Thumbnail</h3>
              <p className="text-sm" style={{ color: colors.neutral[500] }}>
                This image is shown on the blog list and cards. Upload an image or enter a URL. Optional: set width, height and alt text for better display and accessibility.
              </p>
            </div>
            <input
              ref={thumbnailInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={handleThumbnailFileChange}
            />
            <div className="rounded-xl border p-5 space-y-4" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background?.light ?? "#fafafa" }}>
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => thumbnailInputRef.current?.click()}
                    disabled={saving}
                    className="min-h-[180px] min-w-[240px] rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white transition-colors disabled:opacity-50"
                    style={{ borderColor: colors.neutral[300], color: colors.neutral[500] }}
                  >
                    {(thumbnailPreview || thumbnailImage) ? (
                      <div className="relative w-[240px] h-[180px] rounded overflow-hidden bg-neutral-100">
                        <Image
                          src={thumbnailPreview || thumbnailImage}
                          alt={thumbnailAlt || "Thumbnail preview"}
                          fill
                          className="object-contain"
                          unoptimized={!!((thumbnailPreview || thumbnailImage)?.startsWith?.("http") && !(thumbnailImage || "").includes("res.cloudinary.com"))}
                          sizes="240px"
                        />
                      </div>
                    ) : (
                      <>
                        <MdAddPhotoAlternate size={40} style={{ color: colors.neutral[400] }} />
                        <span className="text-sm font-medium">Upload thumbnail</span>
                        <span className="text-xs">JPG, PNG, GIF, WebP</span>
                      </>
                    )}
                  </button>
                  {(thumbnailPreview || thumbnailImage) && (
                    <button
                      type="button"
                      onClick={clearThumbnail}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Clear thumbnail
                    </button>
                  )}
                </div>
                <div className="flex-1 min-w-[200px] space-y-4">
                  {!thumbnailFile && (
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>Or image URL</label>
                      <input
                        type="url"
                        value={thumbnailImage}
                        onChange={(e) => setThumbnailImage(e.target.value)}
                        placeholder="https://..."
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.neutral[300] }}
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>Alt text</label>
                    <input
                      type="text"
                      value={thumbnailAlt}
                      onChange={(e) => setThumbnailAlt(e.target.value)}
                      placeholder="Describe the image for accessibility"
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                      style={{ borderColor: colors.neutral[300] }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>Width (px)</label>
                      <input
                        type="number"
                        min={1}
                        value={thumbnailWidth}
                        onChange={(e) => setThumbnailWidth(e.target.value)}
                        placeholder="e.g. 600"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.neutral[300] }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[600] }}>Height (px)</label>
                      <input
                        type="number"
                        min={1}
                        value={thumbnailHeight}
                        onChange={(e) => setThumbnailHeight(e.target.value)}
                        placeholder="e.g. 400"
                        className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
                        style={{ borderColor: colors.neutral[300] }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "faq" && (
          <div className="space-y-4">
            <p className="text-sm" style={{ color: colors.neutral[500] }}>
              Add FAQs for this blog. They can be used on the post page and in FAQ schema for SEO.
            </p>
            <div className="space-y-4">
              {faqs.map((item, index) => (
                <div
                  key={index}
                  className="rounded-xl border p-4 space-y-3"
                  style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-medium shrink-0" style={{ color: colors.neutral[500] }}>
                      FAQ #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFaqs((prev) => {
                          if (prev.length <= 1) return prev;
                          return prev.filter((_, i) => i !== index);
                        })
                      }
                      disabled={faqs.length <= 1}
                      className="p-1.5 rounded border cursor-pointer hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                      style={{ borderColor: colors.neutral[200] }}
                      title="Remove FAQ"
                    >
                      <Trash className="text-red-600" size={16} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) =>
                      setFaqs((prev) => {
                        const next = [...prev];
                        next[index] = { ...next[index], question: e.target.value };
                        return next;
                      })
                    }
                    placeholder="Question"
                    className="w-full border rounded-lg px-4 py-2 focus:outline-none"
                    style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
                  />
                  <textarea
                    value={item.answer}
                    onChange={(e) =>
                      setFaqs((prev) => {
                        const next = [...prev];
                        next[index] = { ...next[index], answer: e.target.value };
                        return next;
                      })
                    }
                    placeholder="Answer"
                    rows={3}
                    className="w-full border rounded-lg px-4 py-2 resize-y focus:outline-none"
                    style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
                className="w-full py-3 rounded-lg border-2 border-dashed font-medium cursor-pointer transition"
                style={{
                  borderColor: colors.neutral[300],
                  color: colors.neutral[600],
                }}
              >
                + Add FAQ
              </button>
            </div>
          </div>
        )}

        {activeTab === "schema" && (
          <div className="rounded-lg border p-4 space-y-4" style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}>
            <h4 className="text-sm font-semibold" style={{ color: colors.text.primary }}>
              SEO / Meta for /{blogSlug || "[slug]"}
            </h4>
            <p className="text-xs" style={{ color: colors.neutral[500] }}>
              Override meta title and description for this blog in search results. Add custom JSON-LD for this post only (not mixed with other blogs).
            </p>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>
                Meta title
              </label>
              <input
                type="text"
                value={blogSeoMeta.title}
                onChange={(e) => setBlogSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. Blog Post Title - INFLIX"
                className="w-full border rounded-lg px-4 py-2 focus:outline-none"
                style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>
                Meta description
              </label>
              <textarea
                rows={2}
                value={blogSeoMeta.description}
                onChange={(e) => setBlogSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Short description for search (150–160 chars)"
                className="w-full border rounded-lg px-4 py-2 resize-y focus:outline-none"
                style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
              />
            </div>
            <div className="pt-3 border-t" style={{ borderColor: colors.neutral[200] }}>
              <p className="text-sm font-medium mb-1" style={{ color: colors.text.primary }}>
                Add schema (JSON-LD)
              </p>
              <p className="text-xs mb-2" style={{ color: colors.neutral[500] }}>
                Paste JSON-LD from a schema generator. This schema is output only on this blog&apos;s page.
              </p>
              <textarea
                value={blogSeoMeta.customSchema}
                onChange={(e) => setBlogSeoMeta((prev) => ({ ...prev, customSchema: e.target.value }))}
                placeholder='e.g. {"@context":"https://schema.org","@type":"BlogPosting","headline":"...",...}'
                rows={8}
                className="w-full border rounded-lg px-4 py-2 font-mono text-sm resize-y focus:outline-none"
                style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
              />
            </div>
          </div>
        )}

          <div className="flex gap-3 flex-wrap pt-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 rounded-lg font-medium cursor-pointer text-white disabled:opacity-50"
              style={{ backgroundColor: colors.primary.main }}
            >
              {saving ? "Saving..." : isEdit ? "Update Blog" : "Create Blog"}
            </button>
            <button
              onClick={handleBackToList}
              disabled={saving}
              className="px-6 py-3 rounded-lg cursor-pointer font-medium border"
              style={{ borderColor: colors.neutral[200], color: colors.text.primary }}
            >
              Cancel
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
