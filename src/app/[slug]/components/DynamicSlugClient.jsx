"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { HiArrowLeft, HiChevronDown } from "react-icons/hi";
import Image from "next/image";
import { MdVerified } from "react-icons/md";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import BlogCard from "@/app/blog/components/BlogCard";

const BlogComments = dynamic(
  () => import("@/app/blog/components/BlogComments"),
  {
    ssr: false,
    loading: () => (
      <p className="mt-10 pt-8 border-t border-inflix text-sm text-inflix-muted">
        Loading comments...
      </p>
    ),
  }
);

export default function DynamicSlugClient({
  content,
  contentType,
  relatedBlogs = [],
  categories = [],
  initialComments = [],
}) {
  const [faqOpenIndex, setFaqOpenIndex] = useState(null);

  if (!content) return null;

  if (contentType === "blog") {
    const layout = content.layout && ["image-left", "image-right", "image-below"].includes(content.layout)
      ? content.layout
      : "image-left";

    const imageBlock = content.image ? (
      <div className="rounded-xl overflow-hidden w-full h-[280px] lg:h-[400px] bg-gray-200 shadow-lg shrink-0 relative">
        <Image
          src={getCloudinaryOptimizedUrl(content.image, { width: 800 })}
          alt={content.title ? `Blog: ${content.title}` : "Blog post image"}
          className="object-contain"
          fill
          sizes="(max-width: 1024px) 100vw, 800px"
          unoptimized={!!(content.image?.startsWith("http") && !content.image.includes("res.cloudinary.com"))}
        />
      </div>
    ) : null;

    const blogCategories = Array.isArray(content.categories) && content.categories.length > 0
      ? content.categories
      : content.category
        ? [content.category]
        : [];
    const metaBar = (
      <p className="flex flex-wrap items-center gap-3 mb-4 pb-4 border-b border-inflix text-sm text-inflix-muted">
        {blogCategories.map((c) => (
          <Link
            key={c}
            href={`/category/${encodeURIComponent(String(c).trim().toLowerCase())}`}
            className="px-2.5 py-1 rounded-md text-xs font-semibold text-white bg-inflix-brand"
          >
            {c}
          </Link>
        ))}
        <span>
          Published on{" "}
          <span className="font-semibold">
            {content.createdAt
              ? new Date(content.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                })
              : ""}
          </span>
        </span>
        {content.updatedAt && content.updatedAt !== content.createdAt && (
          <span>
            Updated{" "}
            <span className="font-semibold">
              {new Date(content.updatedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                timeZone: "UTC",
              })}
            </span>
          </span>
        )}
      </p>
    );

    const postBody = content.body && content.body.trim() ? (
      <div
        id="overview"
        className="prose prose-lg max-w-none min-w-0 scroll-mt-24 blog-rich-text text-gray-700"
        dangerouslySetInnerHTML={{ __html: content.body }}
      />
    ) : (
      <div
        id="overview"
        className="prose prose-lg max-w-none min-w-0 scroll-mt-24 text-gray-700"
      >
        <p className="whitespace-pre-wrap leading-relaxed text-lg">{content.description}</p>
      </div>
    );

    const textBlock = (
      <div className="min-w-0">
        <h1 className="text-2xl capitalize md:text-4xl font-bold mb-3 leading-tight text-inflix-primary">
          {content.title}
        </h1>
        {metaBar}
        {postBody}
      </div>
    );

    const hasContentRows = Array.isArray(content.contentRows) && content.contentRows.length > 0;
    function getGridTemplate(rowLayout) {
      const parts = (rowLayout || "100").split("/").map(Number);
      return parts.map((p) => `${p}fr`).join(" ");
    }
    const contentRowsLayout = hasContentRows && (
      <div className="min-w-0">
        <h1 className="text-2xl capitalize md:text-4xl font-bold mb-3 leading-tight text-inflix-primary">
          {content.title}
        </h1>
        {metaBar}
        <div id="overview" className="space-y-10 mt-6 text-gray-700">
          {content.contentRows.map((row, rowIdx) => {
            const columns = row.columns || [];
            const hasContent = columns.some((col) => col.blocks?.length > 0);
            if (!hasContent) return null;
            return (
              <div
                key={rowIdx}
                className="grid gap-6"
                style={{ gridTemplateColumns: getGridTemplate(row.rowLayout) }}
              >
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="min-w-0">
                    {(col.blocks || []).map((block, blockIdx) => {
                      if (block.type === "image" && block.image) {
                        const hasExplicitSize = block.imageWidth > 0 && block.imageHeight > 0;
                        return hasExplicitSize ? (
                          <div key={blockIdx} className="rounded-xl overflow-hidden bg-gray-100">
                            <Image
                              src={getCloudinaryOptimizedUrl(block.image, { width: block.imageWidth })}
                              alt={block.imageAlt || ""}
                              width={block.imageWidth}
                              height={block.imageHeight}
                              className="max-w-full h-auto"
                              unoptimized={!!(block.image?.startsWith("http") && !block.image?.includes("res.cloudinary.com"))}
                            />
                          </div>
                        ) : (
                          <div key={blockIdx} className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100">
                            <Image
                              src={getCloudinaryOptimizedUrl(block.image, { width: 800 })}
                              alt={block.imageAlt || ""}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 800px"
                              unoptimized={!!(block.image?.startsWith("http") && !block.image?.includes("res.cloudinary.com"))}
                            />
                          </div>
                        );
                      }
                      if (block.type === "text" && block.body) {
                        return (
                          <div
                            key={blockIdx}
                            className="prose prose-lg max-w-none min-w-0 blog-rich-text text-gray-700"
                            dangerouslySetInnerHTML={{ __html: block.body }}
                          />
                        );
                      }
                      return null;
                    })}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );

    const hasBlocks = Array.isArray(content.blocks) && content.blocks.length > 0;
    const blocksLayout = content.blocksLayout && ["single", "double", "triple"].includes(content.blocksLayout) ? content.blocksLayout : "single";
    const isBlockEmpty = (b) =>
      b.type === "image" ? !b.image : !(b.body && String(b.body).trim());
    const withIndex = hasBlocks ? content.blocks.map((blk, idx) => ({ blk, i: idx })) : [];
    const visibleBlocks = withIndex.filter((item) => !isBlockEmpty(item.blk));
    const nextIsEmpty = (idx) =>
      idx + 1 < content.blocks.length && isBlockEmpty(content.blocks[idx + 1]);
    const gridColsClass =
      blocksLayout === "single"
        ? "grid-cols-1"
        : blocksLayout === "double"
          ? "grid-cols-1 sm:grid-cols-2"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    const colSpanClass = (fullWidth) =>
      !fullWidth ? "" : blocksLayout === "double" ? "sm:col-span-2" : blocksLayout === "triple" ? "sm:col-span-2 lg:col-span-3" : "";
    const blocksGridLayout = hasBlocks && (
      <div className="min-w-0">
        <h1 className="text-2xl capitalize md:text-4xl font-bold mb-3 leading-tight text-inflix-primary">
          {content.title}
        </h1>
        {metaBar}
        <div
          id="overview"
          className={`grid gap-4 lg:gap-6 mt-6 ${gridColsClass} text-gray-700`}
        >
          {visibleBlocks.map(({ blk, i }) => {
            const fullWidth = blocksLayout !== "single" && nextIsEmpty(i);
            const spanClass = colSpanClass(fullWidth);
            if (blk.type === "image") {
              return (
                <div key={i} className={spanClass}>
                  <div className="rounded-xl overflow-hidden w-full h-[280px] lg:h-[400px] bg-gray-200 relative">
                    <Image
                      src={getCloudinaryOptimizedUrl(blk.image, { width: 800 })}
                      alt={blk.imageAlt || (content.title ? `Blog: ${content.title}` : "Post image")}
                      className="object-contain"
                      fill
                      sizes="(max-width: 1024px) 100vw, 800px"
                      unoptimized={!!(blk.image?.startsWith("http") && !blk.image?.includes("res.cloudinary.com"))}
                    />
                  </div>
                </div>
              );
            }
            return (
              <div
                key={i}
                className={`prose prose-lg max-w-none min-w-0 rounded-xl p-4 blog-rich-text bg-inflix-white text-gray-700 ${spanClass}`}
                dangerouslySetInnerHTML={{ __html: blk.body || "" }}
              />
            );
          })}
        </div>
      </div>
    );

    const heroLayout = hasContentRows
      ? contentRowsLayout
      : hasBlocks
      ? blocksGridLayout
      : !imageBlock
        ? textBlock
        : layout === "image-below"
          ? (
              <div className="flex flex-col gap-4 lg:gap-5">
                {imageBlock}
                {textBlock}
              </div>
            )
          : layout === "image-right"
            ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
                  {textBlock}
                  {imageBlock}
                </div>
              )
            : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
                  {imageBlock}
                  {textBlock}
                </div>
              );

    const tocAndCategoriesAside = (
      <aside className="w-full shrink-0" aria-label="Table of contents">
        <nav className="rounded-xl p-3 lg:p-4 border bg-inflix-white border-inflix">
          <h3 className="text-sm font-bold mb-2 lg:mb-3 text-inflix-primary">
            Table of Contents
          </h3>
          <ul className="space-y-1.5 mb-4 text-sm text-gray-700">
            <li>
              <a href="#overview" className="block py-1 px-2 rounded-lg hover:underline focus:outline-none focus:ring-2 focus:ring-offset-1 text-inflix-brand">
                Overview
              </a>
            </li>
            <li>
              <a href="#comments" className="block py-1 px-2 rounded-lg hover:underline focus:outline-none focus:ring-2 focus:ring-offset-1 text-inflix-brand">
                Comments
              </a>
            </li>
            <li>
              <a href="#related" className="block py-1 px-2 rounded-lg hover:underline focus:outline-none focus:ring-2 focus:ring-offset-1 text-inflix-brand">
                More to read
              </a>
            </li>
          </ul>
          <div className="border-t border-inflix pt-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide mb-2 text-inflix-muted">
              Categories
            </h4>
            {categories.length === 0 ? (
              <p className="text-sm text-inflix-muted">No categories yet</p>
            ) : (
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:space-y-1">
                <li>
                  <Link href="/blog" className="inline-block py-1.5 px-3 rounded-lg text-sm font-medium text-gray-700">
                    All Blogs
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat}>
                    <Link
                      href={`/category/${encodeURIComponent(String(cat).trim().toLowerCase())}`}
                      className={`inline-block py-1.5 px-3 rounded-lg text-sm font-medium text-gray-700 ${content.category && String(content.category).trim() === String(cat).trim() ? "bg-gray-200" : "bg-transparent"}`}
                    >
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>
      </aside>
    );

    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-5 py-12 lg:py-16">
        <div className="flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-8">
          {/* Left: Back + TOC/categories — sticky on lg */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 lg:flex-col lg:items-stretch lg:w-44 xl:w-48 shrink-0 order-first lg:sticky lg:top-20">
            <Link href="/blog">
              <button
                type="button"
                className="inline-flex items-center cursor-pointer gap-2 px-4 py-2 rounded-lg transition-colors bg-gray-100 text-inflix-brand"
              >
                <HiArrowLeft size={18} aria-hidden /> Back to Blogs
              </button>
            </Link>
            {tocAndCategoriesAside}
          </div>

          {/* Main content */}
          <article className="flex-1 min-w-0 order-2">
            {heroLayout}

            {content.author && String(content.author).trim() && (
              <p className="mt-8 pt-6 border-t border-inflix inline-flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 bg-gray-100">
                <span className="text-xs font-semibold uppercase tracking-wider text-inflix-muted">Author</span>
                <span className="text-base font-semibold capitalize text-inflix-primary">{content.author}</span>
              </p>
            )}

            {Array.isArray(content.faq) && content.faq.length > 0 && (
              <section id="faq" className="mt-10 pt-8 border-t border-inflix scroll-mt-24">
                <h2 className="text-2xl font-bold mb-6 text-inflix-primary">
                  Frequently Asked Questions
                </h2>
                <ul className="space-y-3">
                  {content.faq
                    .filter((item) => (item?.question || "").trim() || (item?.answer || "").trim())
                    .map((item, index) => {
                      const isOpen = faqOpenIndex === index;
                      return (
                        <li
                          key={index}
                          className="rounded-xl border border-inflix bg-gray-50/50 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setFaqOpenIndex(isOpen ? null : index)}
                            className="w-full flex items-center justify-between gap-3 text-left px-4 py-4 sm:px-5 sm:py-5 hover:bg-gray-100/80 transition-colors focus:outline-none"
                            aria-expanded={isOpen}
                            aria-controls={`faq-answer-${index}`}
                            id={`faq-question-${index}`}
                          >
                            <span className="text-lg font-semibold text-inflix-primary pr-2">
                              {String(item.question || "").trim() || "Question"}
                            </span>
                            <HiChevronDown
                              className={`shrink-0 w-6 h-6 text-inflix-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                              aria-hidden
                            />
                          </button>
                          <div
                            id={`faq-answer-${index}`}
                            role="region"
                            aria-labelledby={`faq-question-${index}`}
                            className={`grid transition-[grid-template-rows] duration-200 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                          >
                            <div className="overflow-hidden">
                              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap px-4 pb-4 pt-0 sm:px-5 sm:pb-5 sm:pt-3 border-t border-inflix/30">
                                {String(item.answer || "").trim() || ""}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                </ul>
              </section>
            )}

            <BlogComments blogId={content._id} initialComments={initialComments} />

            <section id="related" className="mt-8 mb-8 scroll-mt-24">
              <h2 className="text-2xl font-bold mb-4 text-inflix-primary">
                {content.category ? `More in ${content.category}` : "More to read"}
              </h2>
              {relatedBlogs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {relatedBlogs.map((blog) => (
                    <BlogCard key={blog._id} blog={blog} href={`/${blog.slug}`} variant="compact" />
                  ))}
                </div>
              ) : (
                <p className="py-6 inflix-neutral-600">
                  No other posts in this category yet. Check out our blog for more insights and tips.
                </p>
              )}
            </section>
          </article>
        </div>
      </section>
    );
  }

  if (contentType === "link") {
    return (
      <div className="bg-inflix-white">
        <section className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h1 className="text-4xl font-bold mb-6 text-inflix-primary">
                {content.title}
              </h1>
              <p className="text-lg leading-relaxed text-inflix-muted">
                {content.description}
              </p>
            </div>
            <div className="flex justify-center lg:justify-end w-full rounded-xl overflow-hidden bg-gray-100">
              <Image
                key={`link-${content.slug}-${content.imageAlt ?? ""}-${content.imageWidth ?? ""}-${content.imageHeight ?? ""}`}
                src={getCloudinaryOptimizedUrl(
                  content.image || "https://inflix.co.uk/wp-content/uploads/2024/05/file-1-1024x1024.png",
                  { width: Math.max(1, Number(content.imageWidth) || 800) }
                )}
                alt={
                  (content.imageAlt && String(content.imageAlt).trim()) ||
                  (content.title ? `${content.title} - INFLIX` : "INFLIX digital services and IT solutions illustration")
                }
                width={Math.max(1, Number(content.imageWidth) || 630)}
                height={Math.max(1, Number(content.imageHeight) || 630)}
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 630px"
                unoptimized={!content.image?.includes("res.cloudinary.com")}
              />
            </div>
          </div>
        </section>
        <section className="max-w-7xl mx-auto px-6 pb-12">
          {content.cards && content.cards.length > 0 && (
            <>
              <h2 className="text-3xl font-bold mb-12 text-inflix-primary">
                Our Services
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {content.cards.map((card, index) => (
                  <div
                    key={index}
                    className="p-6 rounded-xl border border-inflix bg-inflix-white transition-all hover:shadow-lg hover:-translate-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <MdVerified size={22} className="text-inflix-brand" />
                      <h3 className="text-xl font-semibold text-inflix-primary">
                        {card.title}
                      </h3>
                    </div>
                    <p className="leading-relaxed text-inflix-muted">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {Array.isArray(content.faq) && content.faq.length > 0 && (
          <section id="faq" className="max-w-7xl mx-auto px-6 pb-20 pt-4 border-t border-inflix/30 scroll-mt-24">
            <h2 className="text-2xl font-bold mb-6 text-inflix-primary">
              Frequently Asked Questions
            </h2>
            <ul className="space-y-3">
              {content.faq
                .filter((item) => (item?.question || "").trim() || (item?.answer || "").trim())
                .map((item, index) => {
                  const isOpen = faqOpenIndex === index;
                  return (
                    <li
                      key={index}
                      className="rounded-xl border border-inflix bg-gray-50/50 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setFaqOpenIndex(isOpen ? null : index)}
                        className="w-full flex items-center justify-between gap-3 text-left px-4 py-4 sm:px-5 sm:py-5 hover:bg-gray-100/80 transition-colors focus:outline-none"
                        aria-expanded={isOpen}
                        aria-controls={`link-faq-answer-${index}`}
                        id={`link-faq-question-${index}`}
                      >
                        <span className="text-lg font-semibold text-inflix-primary pr-2">
                          {String(item.question || "").trim() || "Question"}
                        </span>
                        <HiChevronDown
                          className={`shrink-0 w-6 h-6 text-inflix-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                          aria-hidden
                        />
                      </button>
                      <div
                        id={`link-faq-answer-${index}`}
                        role="region"
                        aria-labelledby={`link-faq-question-${index}`}
                        className={`grid transition-[grid-template-rows] duration-200 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                      >
                        <div className="overflow-hidden">
                          <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap px-4 pb-4 pt-4 sm:px-5 sm:pb-5 sm:pt-5 border-t border-inflix/30">
                            {String(item.answer || "").trim() || ""}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </section>
        )}
      </div>
    );
  }

  return null;
}
