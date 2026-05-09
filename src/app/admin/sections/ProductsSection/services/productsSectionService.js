/**
 * Admin Products section API service – CRUD for products and section config.
 * Used by ProductsSection.jsx in this folder only.
 */
const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const getProducts = async (options = {}) => {
  const page = options.page ?? DEFAULT_PAGE;
  const limit = options.limit ?? DEFAULT_LIMIT;
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await fetch(`${BASE_URL}/products?${params}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) {
        return { data: [], pagination: { page: 1, limit, total: 0, totalPages: 0 } };
      }
      throw new Error("Failed to fetch products");
    }
    const json = await response.json();
    const data = json?.data ?? [];
    const products = Array.isArray(data) ? data : [];
    const pagination = json?.pagination ?? { page, limit, total: products.length, totalPages: 1 };
    return { data: products, pagination };
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};

export const getProductById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch product");
    return await response.json();
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    throw error;
  }
};

export const createProduct = async (productData) => {
  try {
    const payload = {
      slug: productData.slug || "",
      title: productData.title || "",
      image: productData.image || "",
      imageAlt: productData.imageAlt ?? "",
      imageWidth: productData.imageWidth != null && productData.imageWidth !== "" ? Number(productData.imageWidth) : null,
      imageHeight: productData.imageHeight != null && productData.imageHeight !== "" ? Number(productData.imageHeight) : null,
      tags: productData.tags || [],
      price: productData.price || "",
      originalPrice: productData.originalPrice || "",
      description: productData.description || "",
      whatIsIncluded: productData.whatIsIncluded || [],
      metaTitle: productData.metaTitle ?? "",
      metaDescription: productData.metaDescription ?? "",
      jsonLd: productData.jsonLd && typeof productData.jsonLd === "object" ? productData.jsonLd : {},
    };
    const response = await fetch(`${BASE_URL}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to create product");
    const json = await response.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Error creating product:", error);
    throw error;
  }
};

export const updateProduct = async (id, productData) => {
  try {
    const payload = {
      slug: productData.slug,
      title: productData.title,
      image: productData.image,
      imageAlt: productData.imageAlt ?? "",
      imageWidth: productData.imageWidth != null && productData.imageWidth !== "" ? Number(productData.imageWidth) : null,
      imageHeight: productData.imageHeight != null && productData.imageHeight !== "" ? Number(productData.imageHeight) : null,
      tags: productData.tags,
      price: productData.price,
      originalPrice: productData.originalPrice,
      description: productData.description,
      whatIsIncluded: productData.whatIsIncluded,
      metaTitle: productData.metaTitle ?? "",
      metaDescription: productData.metaDescription ?? "",
      jsonLd: productData.jsonLd && typeof productData.jsonLd === "object" ? productData.jsonLd : {},
    };
    const response = await fetch(`${BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Failed to update product");
    const json = await response.json();
    return json?.data ?? json;
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
};

export const deleteProduct = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete product");
    return await response.json();
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
};

export const getProductsSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/products/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch products section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching products section config:", error);
    throw error;
  }
};

export const updateProductsSectionConfig = async (data) => {
  try {
    const response = await fetch(`${BASE_URL}/products/section-config`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sectionTitle: data.sectionTitle ?? "",
        sectionDescription: data.sectionDescription ?? "",
      }),
    });
    if (!response.ok) throw new Error("Failed to update products section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating products section config:", error);
    throw error;
  }
};
