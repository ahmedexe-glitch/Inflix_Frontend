"use client";

import { colors } from "@/config/colorConfig";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Trash } from "lucide-react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsSectionConfig,
  updateProductsSectionConfig,
} from "./services/productsSectionService";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import { getSeoMeta, updateSeoMeta } from "@/app/admin/sections/SeoSection/services/seoSectionService";

export default function ProductsSection() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState("content");
  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [sectionConfig, setSectionConfig] = useState({
    sectionTitle: "Our Products",
    sectionDescription: "",
  });
  const [headerSaving, setHeaderSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [tempProduct, setTempProduct] = useState({
    slug: "",
    title: "",
    image: "",
    imageAlt: "",
    imageWidth: "",
    imageHeight: "",
    tags: [],
    price: "",
    originalPrice: "",
    description: "",
    whatIsIncluded: [],
    metaTitle: "",
    metaDescription: "",
    jsonLd: {},
  });
  const [seoSectionOpen, setSeoSectionOpen] = useState(false);
  /** Raw JSON string for Schema (JSON-LD) textarea; synced when form opens or product changes. */
  const [jsonLdString, setJsonLdString] = useState("");
  /** Read-only: (originalPrice - price) / originalPrice * 100. 0 when invalid. Never store. */
  const [calculatedDiscount, setCalculatedDiscount] = useState(0);

  // Load products and section header on component mount
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [productsResult, config] = await Promise.all([
          getProducts({ page: 1, limit: 100 }),
          getProductsSectionConfig().catch(() => null),
        ]);
        setProducts(productsResult?.data ?? []);
        if (config) {
          setSectionConfig({
            sectionTitle: config.sectionTitle ?? "Our Products",
            sectionDescription: config.sectionDescription ?? "",
          });
        }
      } catch (err) {
        console.error("Failed to load products:", err);
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  // Auto-calculate discount on price change. Formula: (originalPrice - price) / originalPrice * 100. Never show negative or invalid.
  useEffect(() => {
    const p = parseFloat(String(tempProduct.price).replace(/[^0-9.-]/g, ""));
    const op = parseFloat(
      String(tempProduct.originalPrice).replace(/[^0-9.-]/g, ""),
    );
    if (op && p >= 0 && op > p && Number.isFinite(op) && Number.isFinite(p)) {
      const percent = Math.round(((op - p) / op) * 100);
      setCalculatedDiscount(percent > 0 ? percent : 0);
    } else {
      setCalculatedDiscount(0);
    }
  }, [tempProduct.price, tempProduct.originalPrice]);

  const handleProductChange = (field, value) => {
    setTempProduct((prev) => ({ ...prev, [field]: value }));
  };

  const handleTagsChange = (value) => {
    // Convert comma-separated string to array
    setTempProduct((prev) => ({
      ...prev,
      tags: value
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag),
    }));
  };

  const handleWhatIsIncludedChange = (value) => {
    // Convert newline-separated string to array
    setTempProduct((prev) => ({
      ...prev,
      whatIsIncluded: value
        .split("\n")
        .map((item) => item.trim())
        .filter((item) => item),
    }));
  };

  const addProduct = () => {
    setTempProduct({
      slug: "",
      title: "",
      image: "",
      imageAlt: "",
      imageWidth: "",
      imageHeight: "",
      tags: [],
      price: "",
      originalPrice: "",
      description: "",
      whatIsIncluded: [],
      metaTitle: "",
      metaDescription: "",
      jsonLd: {},
    });
    setJsonLdString("{}");
    setCalculatedDiscount(0);
    setActiveIndex(null);
    setShowForm(true);
  };

  const removeProduct = async (index) => {
    const product = products[index];
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    if (product._id) {
      try {
        setLoading(true);
        await deleteProduct(product._id);
        setProducts(products.filter((_, i) => i !== index));
        setSuccess("Product deleted successfully!");
        setTimeout(() => setSuccess(null), 3000);
      } catch (err) {
        setError(err.message || "Failed to delete product");
        console.error("Error deleting product:", err);
      } finally {
        setLoading(false);
      }
    } else {
      // Just remove from local state if not saved yet
      setProducts(products.filter((_, i) => i !== index));
    }
  };

  const handleSaveChanges = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const product = tempProduct;
      let jsonLdToSave = product.jsonLd && typeof product.jsonLd === "object" ? product.jsonLd : {};
      try {
        const parsed = jsonLdString.trim() ? JSON.parse(jsonLdString) : {};
        if (parsed && typeof parsed === "object") jsonLdToSave = parsed;
      } catch (_) {}
      const normalizedTags = Array.isArray(product.tags)
        ? product.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(product.tags ?? "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
      // Slug from title only (no price / "original price" etc.) for clean URLs
      const normalizedSlug =
        String(product.title ?? "")
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || "product";
      // Keep description optional in UI, but ensure backend-required field is populated.
      const normalizedDescription =
        String(product.description ?? "").trim() ||
        String(product.title ?? "").trim() ||
        "Product description";

      // Validate required fields
      if (
        !product.title ||
        !product.image ||
        !product.price ||
        normalizedTags.length === 0
      ) {
        setError("All fields are required: title, image, tags, price");
        setLoading(false);
        return;
      }

      let result;

      // Create new product
      if (!product._id) {
        result = await createProduct({
          slug: normalizedSlug,
          title: product.title,
          image: product.image,
          imageAlt: product.imageAlt ?? "",
          imageWidth: product.imageWidth != null && product.imageWidth !== "" ? product.imageWidth : null,
          imageHeight: product.imageHeight != null && product.imageHeight !== "" ? product.imageHeight : null,
          tags: normalizedTags,
          price: product.price,
          originalPrice: product.originalPrice || "",
          description: normalizedDescription,
          whatIsIncluded: Array.isArray(product.whatIsIncluded)
            ? product.whatIsIncluded
            : [],
          metaTitle: product.metaTitle ?? "",
          metaDescription: product.metaDescription ?? "",
          jsonLd: jsonLdToSave,
        });
        // Add new product to array
        setProducts((prev) => [...prev, result]);
      } else {
        // Update existing product (discount not stored; calculated from price + originalPrice)
        result = await updateProduct(product._id, {
          slug: normalizedSlug,
          title: product.title,
          image: product.image,
          imageAlt: product.imageAlt ?? "",
          imageWidth: product.imageWidth != null && product.imageWidth !== "" ? product.imageWidth : null,
          imageHeight: product.imageHeight != null && product.imageHeight !== "" ? product.imageHeight : null,
          tags: normalizedTags,
          price: product.price,
          originalPrice: product.originalPrice || "",
          description: normalizedDescription,
          whatIsIncluded: Array.isArray(product.whatIsIncluded)
            ? product.whatIsIncluded
            : [],
          metaTitle: product.metaTitle ?? "",
          metaDescription: product.metaDescription ?? "",
          jsonLd: jsonLdToSave,
        });
        // Update product in array
        const updated = products.map((p) =>
          p._id === product._id ? result : p,
        );
        setProducts(updated);
      }

      setSuccess("Product saved successfully!");
      setShowForm(false);
      setActiveIndex(null);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save product");
      console.error("Error saving product:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveSectionHeader = async () => {
    try {
      setHeaderSaving(true);
      setError(null);
      await updateProductsSectionConfig({
        sectionTitle: sectionConfig.sectionTitle,
        sectionDescription: sectionConfig.sectionDescription,
      });
      setSuccess("Section header saved!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.message || "Failed to save section header");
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
          const stored = res.data.pageMeta?.shop;
          setSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load shop SEO meta:", err);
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
      pageMeta.shop = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "Shop SEO meta saved." });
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
          Products Page
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage the products section header and individual product cards below.
          Each area is grouped into a clear block so it is easier to scan and
          edit.
        </p>
      </div>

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

      {/* Success Message */}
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

      {/* Error Message */}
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
            Shop Page – SEO Meta
          </h3>
          <p className="text-sm" style={{ color: colors.neutral[500] }}>
            Override the meta title and description for <code>/shop</code>.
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
                placeholder="Custom title for Shop page"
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
                placeholder="Custom description for Shop page"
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
        className="rounded-lg shadow-md p-6 space-y-8"
        style={{ backgroundColor: colors.background.white }}
      >
        <section className="border border-slate-200 rounded-lg p-5 space-y-4">
          <div>
            <h3
              className="text-xl font-semibold"
              style={{ color: colors.text.primary }}
            >
              Section header
            </h3>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl">
              Controls the title and description shown above the products grid
              on the public page.
            </p>
          </div>

          <div className="space-y-4 mt-1">
            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Section Title
              </label>
              <input
                type="text"
                placeholder="Our Products"
                value={sectionConfig.sectionTitle ?? ""}
                onChange={(e) =>
                  setSectionConfig((p) => ({
                    ...p,
                    sectionTitle: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.light,
                }}
              />
            </div>

            <div>
              <label
                style={{ color: colors.neutral[500] }}
                className="block text-sm font-semibold mb-2"
              >
                Section Description
              </label>
              <textarea
                rows="4"
                placeholder="Short description about your products..."
                value={sectionConfig.sectionDescription ?? ""}
                onChange={(e) =>
                  setSectionConfig((p) => ({
                    ...p,
                    sectionDescription: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 rounded-md border"
                style={{
                  borderColor: colors.neutral[200],
                  backgroundColor: colors.background.light,
                }}
              />
            </div>

            <button
              type="button"
              onClick={saveSectionHeader}
              disabled={headerSaving}
              className="px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60 font-semibold"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {headerSaving ? "Saving..." : "Save section header"}
            </button>
          </div>
        </section>

        <section className="border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3
                className="text-xl font-semibold"
                style={{ color: colors.text.primary }}
              >
                Product cards
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Add, edit, and remove individual products that appear in the
                products grid.
              </p>
            </div>

            <button
              onClick={addProduct}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-md font-semibold text-white disabled:opacity-50"
              style={{ backgroundColor: colors.blue[600] }}
            >
              <Plus size={18} /> Add Product
            </button>
          </div>

          {!showForm && (
            <>
              {products.length === 0 && !loading && (
                <p className="text-sm text-gray-500">No products added yet.</p>
              )}

              {loading && products.length === 0 && (
                <p className="text-sm text-gray-500">Loading products...</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.map((product, index) => (
                  <div
                    key={index}
                    className="p-6 rounded-lg border hover:shadow-md transition"
                    style={{
                      backgroundColor: colors.background.light,
                      borderColor: colors.neutral[200],
                    }}
                  >
                    <h4 className="text-lg font-semibold mb-2 capitalize">
                      {product.title || "Untitled Product"}
                    </h4>
                    <p className="text-sm text-slate-600 mb-4 line-clamp-3">
                      {product.description || "No description provided"}
                    </p>

                    <div className="flex justify-between">
                      <button
                        onClick={() => {
                          const jl = product.jsonLd && typeof product.jsonLd === "object" ? product.jsonLd : {};
                          setTempProduct({
                            ...product,
                            discount: undefined,
                            imageAlt: product.imageAlt ?? "",
                            imageWidth: product.imageWidth != null && product.imageWidth !== "" ? product.imageWidth : "",
                            imageHeight: product.imageHeight != null && product.imageHeight !== "" ? product.imageHeight : "",
                            metaTitle: product.metaTitle ?? "",
                            metaDescription: product.metaDescription ?? "",
                            jsonLd: jl,
                          });
                          setJsonLdString(JSON.stringify(jl, null, 2));
                          setActiveIndex(index);
                          setShowForm(true);
                        }}
                        className="text-blue-600 cursor-pointer font-semibold text-sm"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => removeProduct(index)}
                        disabled={loading}
                        className="text-red-600 flex items-center cursor-pointer gap-1 text-sm disabled:opacity-50"
                      >
                        <Trash size={14} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {showForm && (
            <section
              className="mt-6 p-6 border rounded-lg space-y-4"
              style={{
                borderColor: colors.neutral[200],
                backgroundColor: colors.background.light,
              }}
            >
              {/* Slug field disabled per request */}
              {/*
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2 "
                >
                  Slug
                </label>
                <input
                  type="text"
                  value={tempProduct.slug || ""}
                  onChange={(e) => handleProductChange("slug", e.target.value)}
                  placeholder="e.g. affiliate-website"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>
              */}

              {/* Title */}
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Product Title
                </label>
                <input
                  type="text"
                  value={tempProduct.title || ""}
                  onChange={(e) => handleProductChange("title", e.target.value)}
                  placeholder="Product Title"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              {/* Image (upload via Multer + Cloudinary) */}
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Product image (upload)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      setUploadingImage(true);
                      setError(null);
                      const { url } = await uploadImageApi(file);
                      handleProductChange("image", url);
                    } catch (err) {
                      setError(err?.message || "Image upload failed");
                    } finally {
                      setUploadingImage(false);
                      e.target.value = "";
                    }
                  }}
                  disabled={uploadingImage}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer disabled:opacity-50"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
                {uploadingImage && (
                  <p
                    className="text-sm mt-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Uploading…
                  </p>
                )}
                {tempProduct.image && (
                  <div className="mt-3 flex items-center gap-3 flex-wrap">
                    <div className="relative w-24 h-24 rounded-md border overflow-hidden bg-neutral-100">
                      <Image
                        src={tempProduct.image}
                        alt={tempProduct.imageAlt || "Product"}
                        fill
                        className="object-contain"
                        unoptimized={
                          !tempProduct.image?.includes("cloudinary.com")
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleProductChange("image", "")}
                      className="text-sm font-medium text-red-600 hover:underline"
                    >
                      Remove image
                    </button>
                  </div>
                )}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      style={{ color: colors.neutral[500] }}
                      className="block text-xs font-semibold mb-1"
                    >
                      Alt text
                    </label>
                    <input
                      type="text"
                      value={tempProduct.imageAlt ?? ""}
                      onChange={(e) =>
                        handleProductChange("imageAlt", e.target.value)
                      }
                      placeholder="Describe the image"
                      className="w-full px-3 py-2 rounded-md border text-sm"
                      style={{
                        borderColor: colors.neutral[200],
                        backgroundColor: colors.background.white,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{ color: colors.neutral[500] }}
                      className="block text-xs font-semibold mb-1"
                    >
                      Width (px)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={tempProduct.imageWidth ?? ""}
                      onChange={(e) =>
                        handleProductChange("imageWidth", e.target.value)
                      }
                      placeholder="e.g. 1200"
                      className="w-full px-3 py-2 rounded-md border text-sm"
                      style={{
                        borderColor: colors.neutral[200],
                        backgroundColor: colors.background.white,
                      }}
                    />
                  </div>
                  <div>
                    <label
                      style={{ color: colors.neutral[500] }}
                      className="block text-xs font-semibold mb-1"
                    >
                      Height (px)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={tempProduct.imageHeight ?? ""}
                      onChange={(e) =>
                        handleProductChange("imageHeight", e.target.value)
                      }
                      placeholder="e.g. 800"
                      className="w-full px-3 py-2 rounded-md border text-sm"
                      style={{
                        borderColor: colors.neutral[200],
                        backgroundColor: colors.background.white,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Description – shown on product detail page */}
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Product Description
                </label>
                <textarea
                  rows="4"
                  value={tempProduct.description || ""}
                  onChange={(e) =>
                    handleProductChange("description", e.target.value)
                  }
                  placeholder="Describe the product. This appears on the product detail page below the image and title."
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              {/* Price and Original Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    style={{ color: colors.neutral[500] }}
                    className="block text-sm font-semibold mb-2"
                  >
                    Price
                  </label>
                  <input
                    type="text"
                    value={tempProduct.price || ""}
                    onChange={(e) =>
                      handleProductChange("price", e.target.value)
                    }
                    placeholder="$99 or ₹7999"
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
                    Original Price (Optional)
                  </label>
                  <input
                    type="text"
                    value={tempProduct.originalPrice || ""}
                    onChange={(e) =>
                      handleProductChange("originalPrice", e.target.value)
                    }
                    placeholder="$99"
                    className="w-full px-4 py-2 rounded-md border"
                    style={{
                      borderColor: colors.neutral[200],
                      backgroundColor: colors.background.white,
                    }}
                  />
                </div>
              </div>

              {/* Discount: read-only, auto-calculated. Formula: (originalPrice - price) / originalPrice. Never manual. */}
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Discount (auto from price & original price)
                </label>
                <input
                  type="text"
                  value={calculatedDiscount ? `${calculatedDiscount}%` : ""}
                  disabled
                  placeholder="No discount"
                  className="w-full px-4 py-2 rounded-md border bg-neutral-100 cursor-not-allowed"
                  style={{ borderColor: colors.neutral[200] }}
                />
                {calculatedDiscount > 0 && (
                  <p
                    className="text-xs mt-1"
                    style={{ color: colors.neutral[500] }}
                  >
                    Preview: {calculatedDiscount}% OFF
                  </p>
                )}
              </div>

              {/* Tags */}
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-2"
                >
                  Tags (comma separated)
                </label>
                <textarea
                  rows="2"
                  value={
                    Array.isArray(tempProduct.tags)
                      ? tempProduct.tags.join(", ")
                      : (tempProduct.tags ?? "")
                  }
                  onChange={(e) => handleTagsChange(e.target.value)}
                  placeholder="Development, Website"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
              </div>

              {/* SEO / Meta (per product) */}
              <div className="border rounded-lg overflow-hidden" style={{ borderColor: colors.neutral[200] }}>
                <button
                  type="button"
                  onClick={() => setSeoSectionOpen((o) => !o)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold"
                  style={{ color: colors.text.primary, backgroundColor: colors.background.light }}
                >
                  <span>SEO / Meta (product page title, description &amp; JSON-LD)</span>
                  <span className="text-lg">{seoSectionOpen ? "−" : "+"}</span>
                </button>
                {seoSectionOpen && (
                  <div className="p-4 space-y-4 border-t" style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}>
                    <p className="text-xs" style={{ color: colors.neutral[500] }}>
                      Override meta title and description for /product/[slug]. Leave blank to use the product title and description.
                    </p>
                    <div>
                      <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Meta title</label>
                      <input
                        type="text"
                        value={tempProduct.metaTitle ?? ""}
                        onChange={(e) => handleProductChange("metaTitle", e.target.value)}
                        placeholder="e.g. Product Name - INFLIX Shop"
                        className="w-full px-4 py-2 rounded-md border text-sm"
                        style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1" style={{ color: colors.neutral[500] }}>Meta description</label>
                      <textarea
                        rows={2}
                        value={tempProduct.metaDescription ?? ""}
                        onChange={(e) => handleProductChange("metaDescription", e.target.value)}
                        placeholder="Short description for search (150–160 chars)"
                        className="w-full px-4 py-2 rounded-md border text-sm resize-y"
                        style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                      />
                    </div>
                    <div className="pt-3 border-t" style={{ borderColor: colors.neutral[200] }}>
                      <p className="text-sm font-semibold mb-2" style={{ color: colors.text.primary }}>Schema (JSON-LD)</p>
                      <p className="text-xs mb-2" style={{ color: colors.neutral[500] }}>
                        Paste a full Product JSON-LD object from a schema generator (e.g. Google Rich Results Test). Output on this product&apos;s page only. Leave empty or invalid to omit.
                      </p>
                      <textarea
                        value={jsonLdString}
                        onChange={(e) => setJsonLdString(e.target.value)}
                        placeholder={'{"@context":"https://schema.org","@type":"Product","name":"...","image":"...","offers":{"@type":"Offer","price":"...","priceCurrency":"GBP"}'}
                        rows={12}
                        className="w-full px-3 py-2 rounded-md border text-sm font-mono resize-y"
                        style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* What's Included field disabled per request */}
              {/*
              <div>
                <label
                  style={{ color: colors.neutral[500] }}
                  className="block text-sm font-semibold mb-1"
                >
                  What's Included
                </label>
                <p
                  style={{ color: colors.neutral[400], fontSize: "0.8125rem" }}
                  className="mb-2"
                >
                  List features or items included with this product.{" "}
                  <strong>Enter one item per line</strong> — for example:
                </p>
                <textarea
                  rows="5"
                  value={
                    Array.isArray(tempProduct.whatIsIncluded)
                      ? tempProduct.whatIsIncluded.join("\n")
                      : (tempProduct.whatIsIncluded ?? "")
                  }
                  onChange={(e) => handleWhatIsIncludedChange(e.target.value)}
                  placeholder="Free installation&#10;1-year warranty&#10;24/7 support&#10;User manual"
                  className="w-full px-4 py-2 rounded-md border"
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: colors.background.white,
                  }}
                />
                <p
                  style={{
                    color: colors.neutral[400],
                    fontSize: "0.75rem",
                    marginTop: "0.375rem",
                  }}
                >
                  {Array.isArray(tempProduct.whatIsIncluded) &&
                  tempProduct.whatIsIncluded.length > 0
                    ? `${tempProduct.whatIsIncluded.length} item${tempProduct.whatIsIncluded.length === 1 ? "" : "s"} entered`
                    : "Empty lines are ignored."}
                </p>
              </div>
              */}

              {/* Save and Cancel Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  onClick={handleSaveChanges}
                  disabled={loading}
                  className="px-6 py-2 rounded-md font-semibold text-white disabled:opacity-50"
                  style={{ backgroundColor: colors.blue[600] }}
                >
                  {loading ? "Saving..." : "Save Product"}
                </button>

                <button
                  onClick={() => {
                    setShowForm(false);
                    setActiveIndex(null);
                  }}
                  className="px-6 py-2 border cursor-pointer rounded-md"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  Cancel
                </button>
              </div>
            </section>
          )}
        </section>
      </div>}
    </div>
  );
}
