import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/app/shop/services/productService";
import { getSeoMetaForPage, getSeoMetaForDynamicPage, buildOpenGraphMetadata } from "@/utils/seoApi";
import ProductDetailClient from "../components/ProductDetailClient";

/** Deterministic hash for stable shuffle per product page (so each product gets 2+ internal links). */
function hashStr(str) {
  let h = 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return h;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const canonical = `/product/${slug}`;
  try {
    const [override, product] = await Promise.all([
      getSeoMetaForDynamicPage("product", slug),
      getProductBySlug(slug),
    ]);
    const entityTitle = product ? `${product.title || "Product"} - INFLIX Shop` : "";
    const entityDesc = product ? (product.description?.slice(0, 160) || "View product details.") : "View product details.";
    // Prefer product's own meta (set in Admin → Products), then SEO override, then entity
    const title = (product?.metaTitle && String(product.metaTitle).trim()) || override?.title || entityTitle || "Product - INFLIX Shop";
    const description = (product?.metaDescription && String(product.metaDescription).trim()) || override?.description || entityDesc;
    const og = buildOpenGraphMetadata({
      title,
      description,
      canonicalPath: canonical,
      imageUrl: product?.image ?? null,
    });
    if (override && (override.title || override.description)) {
      return {
        title,
        description,
        alternates: { canonical },
        ...og,
      };
    }
    if (product) {
      return {
        title: entityTitle,
        description: entityDesc,
        alternates: { canonical },
        ...og,
      };
    }
  } catch (_) {}
  const fallback = await getSeoMetaForPage("product-not-found");
  const og = buildOpenGraphMetadata({
    title: fallback.title,
    description: fallback.description,
    canonicalPath: canonical,
  });
  return { ...fallback, alternates: { canonical }, ...og };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  let product = null;
  let otherProducts = [];

  try {
    const [productData, productsResult] = await Promise.all([
      getProductBySlug(slug),
      getProducts({ page: 1, limit: 50 }),
    ]);
    if (productData) {
      product = productData;
      const list = productsResult?.data ?? [];
      const others = list.filter((p) => (p.slug || p._id) !== slug);
      // Shuffle deterministically by slug so each product page links to 8 others;
      // distribution spreads links so every product gets 2+ dofollow internal links (Ahrefs).
      others.sort((a, b) => hashStr(slug + (a.slug || a._id)) - hashStr(slug + (b.slug || b._id)));
      otherProducts = others.slice(0, 8);
    }
  } catch (err) {
    console.error("Failed to fetch product:", err);
  }

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailClient product={product} otherProducts={otherProducts} />
  );
}
