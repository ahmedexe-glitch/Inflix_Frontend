"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { motion } from "framer-motion";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import { stripEmptyBlocks } from "@/utils/richText";

function getGridTemplate(rowLayout) {
  const parts = (rowLayout || "100").split("/").map(Number);
  return parts.map((p) => `${p}fr`).join(" ");
}

function BlockRenderer({ block }) {
  if (block.type === "image" && block.image) {
    const hasExplicitSize = block.imageWidth > 0 && block.imageHeight > 0;
    return hasExplicitSize ? (
      <div className="rounded-xl overflow-hidden bg-gray-100">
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
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100">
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
    const sanitizedBody = stripEmptyBlocks(block.body);
    if (!sanitizedBody) return null;
    return (
      <div
        className="prose prose-lg max-w-none min-w-0 blog-rich-text text-inflix-muted"
        dangerouslySetInnerHTML={{ __html: sanitizedBody }}
      />
    );
  }
  return null;
}

function CustomSectionBlocksContent({ sec, variant = "default" }) {
  const rows = Array.isArray(sec.contentRows) ? sec.contentRows : [];
  if (rows.length === 0) return null;

  return (
    <section className="py-6 md:py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {(sec.titleMain || sec.titleHighlight) && (
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-4"
          >
            <h2 className="text-3xl md:text-4xl font-bold">
              <span className="text-inflix-primary">{(sec.titleMain || "").trim()}</span>
              {(sec.titleHighlight || "").trim() && (
                <>
                  {" "}
                  <span className="inflix-highlight-span">{(sec.titleHighlight || "").trim()}</span>
                </>
              )}
            </h2>
          </motion.div>
        )}
        <div className="space-y-4">
          {rows.map((row, rowIdx) => {
            const columns = row.columns || [];
            const hasContent = columns.some((col) => col.blocks?.length > 0);
            if (!hasContent) return null;
            return (
              <motion.div
                key={rowIdx}
                initial={{ opacity: 1, y: 0 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="grid gap-4"
                style={{ gridTemplateColumns: getGridTemplate(row.rowLayout) }}
              >
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="space-y-2 min-w-0">
                    {(col.blocks || []).map((block, blockIdx) => (
                      <BlockRenderer key={blockIdx} block={block} />
                    ))}
                  </div>
                ))}
              </motion.div>
            );
          })}
        </div>
        {sec.linkUrl && (
          <div className="mt-4 text-center">
            <Link
              href={sec.linkUrl}
              className="inline-flex items-center gap-2 font-semibold transition-all hover:opacity-80 text-inflix-brand"
            >
              {sec.linkText || (variant === "blocks" ? "Learn more" : "Read more")}
              <FaArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function CustomSectionItem({ sec, variant = "default" }) {
  const isCaseStudies =
    variant === "default" &&
    sec.titleMain?.toLowerCase() === "case studies" &&
    sec.titleHighlight?.toLowerCase() === "we deliver";

  const hasList = Array.isArray(sec.listItems) && sec.listItems.length > 0;

  if (sec.imageUrl) {
    return (
      <section className="py-8 md:py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 1, x: 0 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={variant === "blocks" ? "order-2 lg:order-1 capitalize" : "order-2 lg:order-1"}
            >
              {(sec.titleMain || sec.titleHighlight) && (
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  <span className="text-inflix-primary">{(sec.titleMain || "").trim()}</span>
                  {(sec.titleHighlight || "").trim() && (
                    <>
                      {" "}
                      <span className="inflix-highlight-span">{(sec.titleHighlight || "").trim()}</span>
                    </>
                  )}
                </h2>
              )}
              {sec.content && (
                <p className={`text-base md:text-lg mb-6 leading-relaxed ${variant === "blocks" ? "inflix-neutral-600" : "capitalize text-inflix-muted"}`}>
                  {sec.content}
                </p>
              )}
              {hasList && !isCaseStudies && (
                <ul className={`list-disc list-inside space-y-2 mb-4 ${variant === "blocks" ? "inflix-neutral-600" : ""}`}>
                  {sec.listItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
              {sec.linkUrl && (
                <Link
                  href={sec.linkUrl}
                  className="inline-flex items-center gap-2 font-semibold transition-all hover:opacity-80 text-inflix-brand"
                >
                  {sec.linkText || (variant === "blocks" ? "Learn more" : "Read more")}
                  <FaArrowRight size={14} />
                </Link>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 1, x: 0 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className={variant === "blocks" ? "order-1 lg:order-2" : "order-1 lg:order-2 flex justify-center lg:justify-end"}
            >
              <div className={`relative w-full overflow-hidden ${variant === "blocks" ? "aspect-video rounded-xl" : "max-w-md aspect-video rounded-2xl shadow-lg"}`}>
                <Image
                  src={getCloudinaryOptimizedUrl(sec.imageUrl, { width: 800 })}
                  alt={sec.imageAlt || (sec.titleMain ? `${sec.titleMain} - Inflix service section` : "Inflix digital service section image")}
                  fill
                  className={variant === "blocks" ? "object-contain" : "object-cover"}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  unoptimized={!!(sec.imageUrl?.startsWith("http") && !sec.imageUrl?.includes("res.cloudinary.com"))}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 md:py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {(sec.titleMain || sec.titleHighlight) && (
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center text-inflix-primary">
              <span>{(sec.titleMain || "").trim()}</span>
              {(sec.titleHighlight || "").trim() && (
                <>
                  {" "}
                  <span className="inflix-highlight-span">{(sec.titleHighlight || "").trim()}</span>
                </>
              )}
            </h2>
          )}
          {sec.content && (
            <p className={`text-base md:text-lg mb-8 text-center max-w-3xl mx-auto leading-relaxed ${variant === "blocks" ? "inflix-neutral-600" : "capitalize text-inflix-muted"}`}>
              {sec.content}
            </p>
          )}
          {sec.linkUrl && (
            <div className="text-center mb-4">
              <Link
                href={sec.linkUrl}
                className="inline-flex items-center gap-2 font-semibold transition-all hover:opacity-80 text-inflix-brand"
              >
                {sec.linkText || (variant === "blocks" ? "Learn more" : "Read more")}
                <FaArrowRight size={14} />
              </Link>
            </div>
          )}
          {hasList && isCaseStudies && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
              {sec.listItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 1, y: 0 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.4 }}
                  className="rounded-2xl p-6 text-center shadow-lg bg-white hover:shadow-xl transition-shadow"
                >
                  <h3 className="text-lg font-semibold capitalize text-inflix-primary">
                    {item}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-inflix-muted">
                    Proven solutions tailored to real business needs, delivering measurable impact.
                  </p>
                </motion.div>
              ))}
            </div>
          )}
          {hasList && !isCaseStudies && (
            <motion.ul
              initial={{ opacity: 1, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`list-disc list-inside space-y-2 max-w-2xl mx-auto ${variant === "blocks" ? "inflix-neutral-600" : "text-inflix-muted"}`}
            >
              {sec.listItems.map((item, i) => (
                <li key={i} className="capitalize">
                  {item}
                </li>
              ))}
            </motion.ul>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default function ServiceCustomSections({ customSections = [], variant = "default" }) {
  if (!Array.isArray(customSections) || customSections.length === 0) return null;

  const sorted = [...customSections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <>
      {sorted.map((sec, index) =>
        Array.isArray(sec.contentRows) && sec.contentRows.length > 0 ? (
          <CustomSectionBlocksContent key={index} sec={sec} variant={variant} />
        ) : (
          <CustomSectionItem key={index} sec={sec} variant={variant} />
        )
      )}
    </>
  );
}
