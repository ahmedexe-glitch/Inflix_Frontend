"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { motion } from "framer-motion";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

export default function ServiceCaseStudiesSection({
  caseStudies = [],
  caseStudiesLayout = "single",
  serviceSlug = "",
}) {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  // Include items that have title, slug (blog category), or description
  const items = Array.isArray(caseStudies)
    ? caseStudies.filter(
        (item) =>
          (item.title || "").trim() ||
          (item.slug || "").trim() ||
          (item.description || "").trim(),
      )
    : [];
  if (items.length === 0) return null;

  const cardsPerRow = 4;
  const showSlider = items.length > cardsPerRow;
  const totalSlides = showSlider ? Math.ceil(items.length / cardsPerRow) : 1;

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  const visibleItems = showSlider
    ? items.slice(currentSlide * cardsPerRow, (currentSlide + 1) * cardsPerRow)
    : items;

  const CardItem = ({ item, isSlider }) => {
    const title = (item.title || "").trim();
    const description = (item.description || "").trim();

    // Generate slug from title if not provided
    const generateSlugFromTitle = (text) => {
      return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
    };

    // Normalize slug: strip leading/trailing slashes for clean URLs
    const normalizeSlug = (s) => {
      if (s == null || typeof s !== "string") return "";
      return String(s).trim().replace(/^\/+|\/+$/g, "") || "";
    };

    const rawCaseSlug = (item.slug || "").trim() || generateSlugFromTitle(title);
    const caseSlug = normalizeSlug(rawCaseSlug) || generateSlugFromTitle(title);
    // Blog category page (lowercase for canonical URL)
    const categorySlug = caseSlug ? caseSlug.toLowerCase() : "";
    const categoryUrl = categorySlug ? `/category/${encodeURIComponent(categorySlug)}` : null;
    const isCategoryCard = !!categoryUrl;
    const featuredImage = item.image;

    // Strip HTML tags from description for preview
    const stripHtml = (html) => {
      if (!html) return "";
      return html.replace(/<[^>]*>/g, "");
    };
    const descriptionPreview = stripHtml(description).substring(0, 100);

    const cardContent = (
      <>
        {/* Featured Image */}
        {featuredImage && (
          <div className="w-full h-[200px] bg-gray-200 relative">
            <Image
              src={getCloudinaryOptimizedUrl(featuredImage, { width: 400 })}
              alt={title || "Case Study"}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 400px"
              unoptimized={!!(featuredImage?.startsWith("http") && !featuredImage.includes("res.cloudinary.com"))}
            />
          </div>
        )}

        {/* Content */}
        <div className="p-6 flex flex-col grow">
          {title && (
            <h3 className="font-semibold capitalize text-lg text-inflix-primary mb-2 line-clamp-2">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm leading-relaxed text-inflix-muted mb-4 line-clamp-3 grow">
              {descriptionPreview}
              {stripHtml(description).length > 100 ? "..." : ""}
            </p>
          )}
          {isCategoryCard && (
            <span className="w-full mt-auto px-4 py-2 rounded-lg text-sm font-semibold text-white bg-inflix-brand hover:shadow-lg hover:brightness-110 transition-all text-center inline-block">
              View posts in this category
            </span>
          )}
        </div>
      </>
    );

    const cardClass = `rounded-xl border border-inflix bg-white shadow-md hover:shadow-lg transition-shadow overflow-hidden flex flex-col h-full ${
      isSlider ? "w-full" : "w-full max-w-sm"
    } ${isCategoryCard ? "cursor-pointer" : ""}`;

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className={cardClass}
      >
        {isCategoryCard ? (
          <Link
            href={categoryUrl}
            prefetch={true}
            onMouseEnter={() => router.prefetch(categoryUrl)}
            className="flex flex-col h-full"
          >
            {cardContent}
          </Link>
        ) : (
          cardContent
        )}
      </motion.div>
    );
  };

  return (
    <section className="py-12 md:py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-2xl md:text-3xl capitalize font-bold mb-8 text-center text-inflix-primary"
        >
          <span>Case </span>
          <span className="inflix-highlight-span">Studies</span>
        </motion.h2>

        {showSlider ? (
          <div className="relative flex flex-col items-center">
            <div className="w-full overflow-hidden">
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: "1.5rem",
                  justifyItems: "center",
                }}
              >
                {visibleItems.map((item, index) => (
                  <CardItem key={index} item={item} isSlider={true} />
                ))}
              </div>
            </div>

            {/* Navigation Arrows */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={handlePrev}
                className="p-2 rounded-full border border-inflix-brand bg-white"
                aria-label="Previous slide"
              >
                <FaChevronLeft size={20} />
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === currentSlide
                        ? "bg-inflix-brand w-6"
                        : "bg-gray-300"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                className="p-2 rounded-full border border-inflix-brand bg-white"
                aria-label="Next slide"
              >
                <FaChevronRight size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "1.5rem",
              justifyItems: "center",
            }}
          >
            {items.map((item, index) => (
              <CardItem key={index} item={item} isSlider={false} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
