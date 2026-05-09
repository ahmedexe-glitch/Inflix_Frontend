"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { LayoutGrid, List } from "lucide-react";
import { getProducts, getProductsSectionConfig } from "@/app/shop/services/productService";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

const DEFAULT_SECTION_TITLE = "About Our Products";
const DEFAULT_SECTION_DESCRIPTION =
  "At Inflix, we deliver high-quality digital products — from websites and mobile apps to branding and scalable applications — crafted to help businesses grow, convert, and lead in the digital space.";

const formatCurrency = (value) => {
  const numericValue = Number(String(value ?? "").replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(numericValue)) return "";
  return `$ ${numericValue.toFixed(2)}`;
};

export default function ShopClient({
  initialProducts = null,
  initialSectionConfig = null,
  initialPagination = null,
  allProductLinks = [],
}) {
  const [, setHoveredCardId] = useState(null);
  const [productsData, setProductsData] = useState(initialProducts ?? []);
  const [sectionConfig, setSectionConfig] = useState(
    initialSectionConfig ?? {
      sectionTitle: DEFAULT_SECTION_TITLE,
      sectionDescription: DEFAULT_SECTION_DESCRIPTION,
    }
  );
  const [pagination, setPagination] = useState(
    initialPagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 }
  );
  const [loading, setLoading] = useState(initialProducts === undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialProducts !== undefined) {
      setProductsData(initialProducts ?? []);
      setSectionConfig(
        initialSectionConfig ?? {
          sectionTitle: DEFAULT_SECTION_TITLE,
          sectionDescription: DEFAULT_SECTION_DESCRIPTION,
        }
      );
      setPagination(
        initialPagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 }
      );
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      try {
        setLoading(true);
        const [result, config] = await Promise.all([
          getProducts({ page: 1, limit: 10 }),
          getProductsSectionConfig().catch(() => null),
        ]);
        setProductsData(result?.data ?? []);
        if (result?.pagination) setPagination(result.pagination);
        if (config) {
          setSectionConfig({
            sectionTitle: config.sectionTitle ?? DEFAULT_SECTION_TITLE,
            sectionDescription: config.sectionDescription ?? DEFAULT_SECTION_DESCRIPTION,
          });
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [initialProducts, initialSectionConfig, initialPagination]);

  const currentPage = Math.max(1, Number(pagination?.page) || 1);
  const pageLimit = Math.max(1, Number(pagination?.limit) || 10);
  const totalItems = Math.max(0, Number(pagination?.total) || 0);
  const totalPagesFromTotal = Math.ceil(totalItems / pageLimit);
  const totalPages = Math.max(
    1,
    Number(pagination?.totalPages) || totalPagesFromTotal || 1
  );
  const showingStart = totalItems === 0 ? 0 : (currentPage - 1) * pageLimit + 1;
  const showingEnd = totalItems === 0 ? 0 : Math.min(currentPage * pageLimit, totalItems);
  const pageHref = (p) => (p === 1 ? "/shop" : `/shop/page/${p}`);
  const previousPageHref = currentPage <= 1 ? "/shop" : pageHref(currentPage - 1);
  const nextPageHref = currentPage >= totalPages ? pageHref(totalPages) : pageHref(currentPage + 1);
  const router = useRouter();

  const handlePageNav = (href) => {
    if (href && href !== "#") router.push(href);
  };

  return (
    <section className="py-12 md:py-16 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA] shop-view-wrapper">
      <style dangerouslySetInnerHTML={{ __html: `
        .shop-view-wrapper:has(#shop-view-list:checked) .label-list { background-color: rgb(37 99 235); color: white; }
        .shop-view-wrapper:has(#shop-view-list:checked) .label-grid { background-color: white; color: rgb(55 65 81); border-color: rgb(209 213 219); }
      `}} />
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 md:mb-14 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#27272A] leading-tight">
              {sectionConfig.sectionTitle}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-neutral-600">
              {sectionConfig.sectionDescription}
            </p>
          </div>
          {/* Grid/List toggle on the right (labels only; inputs are below for CSS sibling selectors) */}
          {!loading && !error && productsData.length > 0 && allProductLinks.length > 0 && (
            <div className="shop-view-labels shrink-0 flex rounded-md border border-neutral-300 overflow-hidden">
              <label
                htmlFor="shop-view-grid"
                className="label-grid inline-flex items-center justify-center w-10 h-10 border-r border-neutral-300 bg-blue-600 text-white cursor-pointer transition-colors hover:bg-blue-700"
                title="Grid view"
              >
                <LayoutGrid className="w-5 h-5" strokeWidth={2} />
              </label>
              <label
                htmlFor="shop-view-list"
                className="label-list inline-flex items-center justify-center w-10 h-10 bg-white text-neutral-700 cursor-pointer transition-colors hover:bg-neutral-50"
                title="List view"
              >
                <List className="w-5 h-5" strokeWidth={2} />
              </label>
            </div>
          )}
        </div>

        {loading && (
          <div className="text-center py-12">
            <p className="text-neutral-600">Loading products...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600">Failed to load products: {error}</p>
          </div>
        )}

        {!loading && !error && productsData.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-600">No products available at the moment.</p>
          </div>
        )}

        {!loading && !error && productsData.length > 0 && (
          <>
            {/* Hidden inputs must be siblings of grid/list for peer-checked to work; labels are in header */}
            {allProductLinks.length > 0 && (
              <>
                <input
                  type="radio"
                  id="shop-view-grid"
                  name="shop-view"
                  defaultChecked
                  className="sr-only"
                  aria-label="Grid view"
                />
                <input
                  type="radio"
                  id="shop-view-list"
                  name="shop-view"
                  className="sr-only peer/list"
                  aria-label="List view"
                />
              </>
            )}
            <div className="peer-checked/list:hidden">
              <motion.div
                className="grid gap-5 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              >
              {productsData.map((card) => {
                const productHref = `/product/${card.slug || card._id}`;
                return (
                <Link key={card._id} href={productHref}>
                <motion.div
                  whileHover={{ y: -8 }}
                  className="group bg-white rounded-2xl border border-neutral-200 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden h-full"
                  onMouseEnter={() => setHoveredCardId(card._id)}
                  onMouseLeave={() => setHoveredCardId(null)}
                >
                  <div className="flex flex-col h-full p-4 sm:p-5">
                    <div className="mb-3 bg-[#FAFAFA] rounded-lg flex items-center justify-center h-32">
                      <Image
                        src={getCloudinaryOptimizedUrl(card.image, {
                          width: Math.max(1, Number(card.imageWidth) || 600),
                        })}
                        alt={
                          (card.imageAlt && String(card.imageAlt).trim()) ||
                          card.title ||
                          "Product"
                        }
                        width={Math.max(1, Number(card.imageWidth) || 260)}
                        height={Math.max(1, Number(card.imageHeight) || 160)}
                        className="max-h-28 w-auto object-contain"
                        loading="lazy"
                        priority={false}
                        unoptimized
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm sm:text-lg capitalize font-bold text-[#27272A] mb-0.5">
                        {card.title}
                      </h3>
                      <p className="text-sm text-neutral-500 line-clamp-2 mb-3">
                        {card.description}
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {Array.isArray(card.tags) &&
                          card.tags.map((tag, index) => (
                            <span
                              key={index}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-sm bg-[#203DA2]/10 text-[#203DA2]"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                      {/* Price - commented out for now
                      <div className="mb-4">
                        {card.originalPrice ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-neutral-400 line-through">
                              {formatCurrency(card.originalPrice)}
                            </span>
                            <span className="text-lg font-semibold text-[#27272A]">
                              {formatCurrency(card.price)}
                            </span>
                          </div>
                        ) : (
                          <div className="text-lg font-semibold text-[#27272A]">
                            {formatCurrency(card.price)}
                          </div>
                        )}
                      </div>
                      */}
                    </div>
                  </div>
                </motion.div>
                </Link>
              );
              })}
            </motion.div>

              {totalPages > 1 && (
                <nav
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                  aria-label="Products pagination"
                >
                <button
                  type="button"
                  onClick={() => handlePageNav(previousPageHref)}
                  disabled={currentPage <= 1}
                  className={`inline-flex items-center justify-center min-w-10 py-2 px-3 rounded-md border text-sm font-medium ${
                    currentPage <= 1
                      ? "border-neutral-200 bg-neutral-100 text-neutral-400 pointer-events-none cursor-not-allowed"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  }`}
                  aria-label="Previous page"
                  aria-disabled={currentPage <= 1}
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePageNav(pageHref(p))}
                        className={`inline-flex items-center justify-center min-w-10 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                          p === currentPage
                            ? "bg-blue-600 text-white border border-blue-600 cursor-default"
                            : "border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                        }`}
                        aria-label={`Page ${p}`}
                        aria-current={p === currentPage ? "page" : undefined}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handlePageNav(nextPageHref)}
                  disabled={currentPage >= totalPages}
                  className={`inline-flex items-center justify-center min-w-10 py-2 px-3 rounded-md border text-sm font-medium ${
                    currentPage >= totalPages
                      ? "border-neutral-200 bg-neutral-100 text-neutral-400 pointer-events-none cursor-not-allowed"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  }`}
                  aria-label="Next page"
                  aria-disabled={currentPage >= totalPages}
                >
                  Next
                </button>
                <span className="ml-2 text-sm text-neutral-500">
                  Showing {showingStart}–{showingEnd} of {totalItems}
                </span>
              </nav>
              )}
            </div>

            {/* List view: same product links, compact list; in DOM for crawlers */}
            {allProductLinks.length > 0 && (
              <div className="hidden peer-checked/list:block">
                <nav
                  className="pt-4 border-t border-neutral-200"
                  aria-label="All products"
                >
                  <h2 className="text-lg font-semibold text-[#27272A] mb-4">
                    All products
                  </h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {allProductLinks.map((p) => (
                      <li key={p._id}>
                        <Link
                          href={`/product/${p.slug || p._id}`}
                          className="text-sm text-blue-600 hover:underline hover:text-blue-800"
                        >
                          {p.title || "Product"}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
