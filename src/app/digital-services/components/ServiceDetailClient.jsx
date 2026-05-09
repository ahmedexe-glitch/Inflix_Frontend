"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { motion } from "framer-motion";
import Button from "@/ui/Button";
import FormSection from "@/ui/FormSection";
import ServiceFeaturesSection from "./ServiceFeaturesSection";
import ServiceCaseStudiesSection from "./ServiceCaseStudiesSection";
import ServiceTechnologiesSection from "./ServiceTechnologiesSection";
import ServiceCustomSections from "./ServiceCustomSections";
import ServiceFAQSection from "./ServiceFAQSection";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import { stripEmptyBlocks } from "@/utils/richText";

function getGridTemplate(rowLayout) {
  const parts = (rowLayout || "100").split("/").map(Number);
  return parts.map((p) => `${p}fr`).join(" ");
}

/** Renders a single block (text or image) – same structure as ServiceCustomSections for consistent UI. */
function HeroBlockRenderer({ block }) {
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

/** Renders content rows (description) – columns align to top to avoid gaps below shorter content; spacing tightened. */
function ContentRowsBlock({ contentRows, className = "" }) {
  const rows = Array.isArray(contentRows) ? contentRows : [];
  if (rows.length === 0) return null;
  return (
    <div className={`space-y-8 ${className}`}>
      {rows.map((row, rowIdx) => {
        const columns = row.columns || [];
        const hasContent = columns.some((col) => col.blocks?.length > 0);
        if (!hasContent) return null;
        return (
          <motion.div
            key={rowIdx}
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid gap-6 items-start"
            style={{ gridTemplateColumns: getGridTemplate(row.rowLayout) }}
          >
            {columns.map((col, colIdx) => (
              <div key={colIdx} className="space-y-3 min-w-0">
                {(col.blocks || []).map((block, blockIdx) => (
                  <HeroBlockRenderer key={blockIdx} block={block} />
                ))}
              </div>
            ))}
          </motion.div>
        );
      })}
    </div>
  );
}

/** Section order on service detail page. Custom sections are injected by insertAfter. */
const SERVICE_SECTION_ORDER = ["basic", "features", "caseStudies", "faq", "end"];

function groupCustomSectionsByInsertAfter(customSections) {
  const groups = {};
  (Array.isArray(customSections) ? customSections : []).forEach((sec) => {
    const key = sec.insertAfter ?? "end";
    if (!groups[key]) groups[key] = [];
    groups[key].push(sec);
  });
  SERVICE_SECTION_ORDER.forEach((key) => {
    if (groups[key]) {
      groups[key].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
  });
  return groups;
}

export default function ServiceDetailClient({ service }) {
  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-inflix-light">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4 text-inflix-primary">
            Service Not Found
          </h1>
          <p className="text-lg mb-8 text-inflix-muted">
            Sorry, we couldn't find this service.
          </p>
          <Link href="/digital-services">
            <Button variant="primary" size="md">
              Back to Services
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const customByInsertAfter = groupCustomSectionsByInsertAfter(service.customSections);

  return (
    <div className="bg-inflix-light">
      <>
        <motion.section
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="py-16 md:py-24 px-4"
        >
          <div className="w-full max-w-7xl mx-auto">
            {/* Title and tagline – centered */}
            <div className="text-center mb-10">
              <motion.h1
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-4xl md:text-5xl lg:text-6xl capitalize font-bold mb-6 leading-tight text-inflix-primary"
              >
                {service.title}
              </motion.h1>

              <motion.p
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-lg md:text-xl max-w-2xl mx-auto mb-4 capitalize text-inflix-muted text-center"
              >
                {service.tagline}
              </motion.p>
            </div>

            {/* Description – content rows (same UI as custom sections) or fallback plain text */}
            {Array.isArray(service.descriptionContentRows) && service.descriptionContentRows.length > 0 ? (
              <div className="max-w-7xl mx-auto mb-10 w-full">
                <ContentRowsBlock contentRows={service.descriptionContentRows} />
              </div>
            ) : (
              service.description && (
                <motion.p
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="text-base md:text-lg max-w-5xl mx-auto mb-10 text-inflix-muted text-center w-full"
                >
                  {service.description}
                </motion.p>
              )
            )}

            <motion.div
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="text-center"
            >
              <Link href="/contact-us">
                <Button variant="primary" size="md" icon={FaArrowRight}>
                  Get Started
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.section>

        {customByInsertAfter.basic?.length > 0 && (
          <ServiceCustomSections customSections={customByInsertAfter.basic} variant="default" />
        )}

        <ServiceFeaturesSection service={service} />
        <ServiceTechnologiesSection service={service} />

        {customByInsertAfter.features?.length > 0 && (
          <ServiceCustomSections customSections={customByInsertAfter.features} variant="default" />
        )}

        <ServiceCaseStudiesSection
          caseStudies={service.caseStudies}
          caseStudiesLayout={service.caseStudiesLayout}
          serviceSlug={service.slug}
        />

        {customByInsertAfter.caseStudies?.length > 0 && (
          <ServiceCustomSections customSections={customByInsertAfter.caseStudies} variant="default" />
        )}

        {customByInsertAfter.faq?.length > 0 && (
          <ServiceCustomSections customSections={customByInsertAfter.faq} variant="default" />
        )}

        <ServiceFAQSection faq={service.faq} />

        {customByInsertAfter.end?.length > 0 && (
          <ServiceCustomSections customSections={customByInsertAfter.end} variant="default" />
        )}
      </>

      <FormSection />

      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/digital-services"
            className="inline-flex items-center gap-2 font-semibold transition-all hover:opacity-70 text-inflix-brand"
          >
            ← Back to Services
          </Link>
        </div>
      </section>
    </div>
  );
}
