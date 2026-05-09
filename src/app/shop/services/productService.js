/**
 * Shop/Product API service – user side (read only).
 * Used by app/shop/page.js, app/product/[slug]/page.js, ShopClient, SeoMetaSection.
 * Cached per request and with revalidate for faster TTFB on shop pagination pages.
 */
import { cache } from "react";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/** Revalidate product list every 2 min to improve cache hit and reduce slow backend calls. */
const PRODUCTS_REVALIDATE = 120;

export const getProducts = cache(async (options = {}) => {
  const page = options.page ?? DEFAULT_PAGE;
  const limit = options.limit ?? DEFAULT_LIMIT;
  try {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const response = await fetch(`${BASE_URL}/products?${params}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: PRODUCTS_REVALIDATE },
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
    const pagination = json?.pagination ?? {
      page,
      limit,
      total: products.length,
      totalPages: 1,
    };
    return { data: products, pagination };
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
});

export const getProductById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch product");
    }
    const json = await response.json();
    return json?.data ?? json ?? null;
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    throw error;
  }
};

export const getProductBySlug = async (slug) => {
  try {
    const response = await fetch(`${BASE_URL}/products/slug/${slug}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch product");
    }
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    throw error;
  }
};

/** Section config changes rarely; cache longer to reduce TTFB on shop pages. */
export const getProductsSectionConfig = cache(async () => {
  try {
    const response = await fetch(`${BASE_URL}/products/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) throw new Error("Failed to fetch products section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching products section config:", error);
    throw error;
  }
});
