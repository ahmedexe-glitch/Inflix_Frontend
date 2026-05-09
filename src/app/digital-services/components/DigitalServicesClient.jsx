"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaArrowRight } from "react-icons/fa";
import { DEFAULT_SECTION_HEADER, getDigitalServicesPageConfig } from "@/layout/OurServices/services/ourServicesService";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import OurServicesClient from "@/layout/OurServices/OurServicesClient";
import Button from "@/ui/Button";
import FormSection from "@/ui/FormSection";
import ServiceCustomSections from "./ServiceCustomSections";

const DEFAULT_HERO = {
  dsHeroTitle: "Inflix IT Services for",
  dsHeroHighlight: "Power Growth",
  dsHeroDescription:
    "Pioneering IT excellence with cutting-edge digital solutions, expert software development, and strategic consulting — built to scale, innovate, and give your business a competitive edge with Inflix.",
  dsHeroButtonText: "Innovate With Us",
  dsHeroButtonUrl: "/contact-us",
};

const DEFAULT_EXPERTISE = {
  dsExpertiseHeading: "Areas of",
  dsExpertiseHighlight: "Expertise",
  dsExpertiseDescription: "",
  dsExpertiseParagraph1:
    "Your business faces constant challenges — scaling faster, cutting costs, staying secure, and keeping customers engaged. That's where Inflix steps in. Our AI & Automation streamlines workflows, while AI/ML Engineering transforms data into smarter decisions.",
  dsExpertiseParagraph2:
    "Custom Software and Product Development deliver platforms that grow with your business — not against it. With Inflix, technology becomes a growth engine, not a bottleneck.",
  dsExpertiseParagraph3:
    "Through Mobile & Web Development, we place your brand where your audience lives. Digital Marketing boosts visibility, Analytics & Advisory sharpen strategy with data-backed insights, and our Staff Augmentation model adds expert talent exactly when you need it.",
  dsExpertiseImageUrl:
    "https://inflix.co.uk/wp-content/uploads/2024/05/2808108_18383-1-1024x1024.jpg",
  dsExpertiseImageAlt: "",
  dsExpertiseImageWidth: null,
  dsExpertiseImageHeight: null,
};

// Optional page-level custom sections for the static Digital Services page
// Reuses the same structure as per-service custom sections.
const DEFAULT_CUSTOM_SECTIONS = [];

export default function DigitalServicesClient({
  initialHero = null,
  initialExpertise = null,
  initialCustomSections = null,
  initialServices = [],
  initialSectionHeader = null,
}) {
  const [hero, setHero] = useState(initialHero ?? DEFAULT_HERO);
  const [expertise, setExpertise] = useState(initialExpertise ?? DEFAULT_EXPERTISE);
  const [customSections, setCustomSections] = useState(
    initialCustomSections ?? DEFAULT_CUSTOM_SECTIONS,
  );
  const [loading, setLoading] = useState(initialHero === undefined && initialExpertise === undefined);

  // Sync from server props when they change
  useEffect(() => {
    if (initialHero !== undefined || initialExpertise !== undefined || initialCustomSections !== undefined) {
      setHero(initialHero ?? DEFAULT_HERO);
      setExpertise(initialExpertise ?? DEFAULT_EXPERTISE);
      setCustomSections(
        Array.isArray(initialCustomSections) ? initialCustomSections : DEFAULT_CUSTOM_SECTIONS,
      );
      setLoading(false);
    }
  }, [initialHero, initialExpertise, initialCustomSections]);

  // Always refetch config on mount so custom sections are up to date (avoids stale server/cache)
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getDigitalServicesPageConfig();
        if (data) {
          if (data.dsHeroTitle != null || data.dsHeroHighlight != null || data.dsHeroDescription != null) {
            setHero({
              dsHeroTitle: data.dsHeroTitle ?? DEFAULT_HERO.dsHeroTitle,
              dsHeroHighlight: data.dsHeroHighlight ?? DEFAULT_HERO.dsHeroHighlight,
              dsHeroDescription: data.dsHeroDescription ?? DEFAULT_HERO.dsHeroDescription,
              dsHeroButtonText: data.dsHeroButtonText ?? DEFAULT_HERO.dsHeroButtonText,
              dsHeroButtonUrl: data.dsHeroButtonUrl ?? DEFAULT_HERO.dsHeroButtonUrl,
            });
          }
          if (data.dsExpertiseHeading != null || data.dsExpertiseParagraph1 != null || data.dsExpertiseImageUrl != null || data.dsExpertiseDescription != null) {
            setExpertise({
              dsExpertiseHeading: data.dsExpertiseHeading ?? DEFAULT_EXPERTISE.dsExpertiseHeading,
              dsExpertiseHighlight: data.dsExpertiseHighlight ?? DEFAULT_EXPERTISE.dsExpertiseHighlight,
              dsExpertiseParagraph1: data.dsExpertiseParagraph1 ?? DEFAULT_EXPERTISE.dsExpertiseParagraph1,
              dsExpertiseParagraph2: data.dsExpertiseParagraph2 ?? DEFAULT_EXPERTISE.dsExpertiseParagraph2,
              dsExpertiseParagraph3: data.dsExpertiseParagraph3 ?? DEFAULT_EXPERTISE.dsExpertiseParagraph3,
              dsExpertiseDescription: data.dsExpertiseDescription ?? "",
              dsExpertiseImageUrl: data.dsExpertiseImageUrl ?? DEFAULT_EXPERTISE.dsExpertiseImageUrl,
              dsExpertiseImageAlt: data.dsExpertiseImageAlt ?? DEFAULT_EXPERTISE.dsExpertiseImageAlt ?? "",
              dsExpertiseImageWidth: data.dsExpertiseImageWidth != null ? data.dsExpertiseImageWidth : DEFAULT_EXPERTISE.dsExpertiseImageWidth,
              dsExpertiseImageHeight: data.dsExpertiseImageHeight != null ? data.dsExpertiseImageHeight : DEFAULT_EXPERTISE.dsExpertiseImageHeight,
            });
          }

          if (Array.isArray(data.customSections)) {
            const normalizedSections = data.customSections.map((sec) => {
              const base = { order: sec.order ?? 0 };
              if (Array.isArray(sec.contentRows) && sec.contentRows.length > 0) {
                base.contentRows = sec.contentRows.map((row) => ({
                  rowLayout: row.rowLayout || "100",
                  columns: (row.columns || []).map((col) => ({
                    blocks: (col.blocks || []).map((b) => ({ ...b })),
                  })),
                }));
              } else {
                base.contentRows = [];
                base.titleMain = sec.titleMain ?? "";
                base.titleHighlight = sec.titleHighlight ?? "";
                base.content = sec.content ?? "";
                base.listItems = Array.isArray(sec.listItems)
                  ? sec.listItems
                  : typeof sec.listItems === "string"
                    ? sec.listItems.split(",").map((s) => s.trim()).filter(Boolean)
                    : [];
                base.imageUrl = sec.imageUrl ?? "";
                base.imagePublicId = sec.imagePublicId ?? "";
                base.imageAlt = sec.imageAlt ?? "";
                base.linkUrl = sec.linkUrl ?? "";
                base.linkText = sec.linkText ?? "";
              }
              return base;
            });
            setCustomSections(
              [...normalizedSections].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
            );
          }
        }
      } catch (err) {
        console.error("Failed to load digital services page config:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <section className="w-full bg-inflix-light">
      <div className="h-full sm:h-full w-full sm:pt-12 flex items-center justify-center">
        <div className="max-w-5xl text-center px-5">
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : (
            <>
              <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-6">
                {hero.dsHeroTitle}
              </h1>
              {hero.dsHeroDescription && (
                <div
                  className="text-lg md:text-xl text-gray-600 mb-8 prose prose-lg max-w-none text-left mx-auto blog-rich-text"
                  dangerouslySetInnerHTML={{ __html: hero.dsHeroDescription }}
                />
              )}
              <div className="flex justify-center">
                <Link href={hero.dsHeroButtonUrl || "/contact-us"}>
                  <Button variant="primary" size="sm" icon={FaArrowRight}>
                    {hero.dsHeroButtonText}
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="w-full">
        <OurServicesClient
          services={initialServices}
          sectionHeader={initialSectionHeader ?? DEFAULT_SECTION_HEADER}
        />
      </div>

      <section className="w-full py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
                {expertise.dsExpertiseHeading}
              </h2>
              {(expertise.dsExpertiseDescription && String(expertise.dsExpertiseDescription).trim()) ? (
                <div
                  className="text-lg text-gray-600 leading-relaxed prose prose-lg max-w-none blog-rich-text"
                  dangerouslySetInnerHTML={{ __html: expertise.dsExpertiseDescription }}
                />
              ) : (
                <>
                  {expertise.dsExpertiseParagraph1 && (
                    <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                      {expertise.dsExpertiseParagraph1}
                    </p>
                  )}
                  {expertise.dsExpertiseParagraph2 && (
                    <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                      {expertise.dsExpertiseParagraph2}
                    </p>
                  )}
                  {expertise.dsExpertiseParagraph3 && (
                    <p className="text-lg text-gray-600 leading-relaxed">
                      {expertise.dsExpertiseParagraph3}
                    </p>
                  )}
                </>
              )}
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg">
                {expertise.dsExpertiseImageUrl ? (
                  <Image
                    src={getCloudinaryOptimizedUrl(expertise.dsExpertiseImageUrl, {
                      width: Math.max(1, Number(expertise.dsExpertiseImageWidth) || 800),
                    })}
                    alt={
                      (expertise.dsExpertiseImageAlt && String(expertise.dsExpertiseImageAlt).trim()) ||
                      "Inflix areas of expertise - digital solutions, software development and IT consulting"
                    }
                    width={Math.max(1, Number(expertise.dsExpertiseImageWidth) || 560)}
                    height={Math.max(1, Number(expertise.dsExpertiseImageHeight) || 420)}
                    className="w-full h-auto"
                    unoptimized={!!(expertise.dsExpertiseImageUrl?.startsWith("http") && !expertise.dsExpertiseImageUrl?.includes("res.cloudinary.com"))}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceCustomSections customSections={customSections} variant="blocks" />



      <FormSection />

      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-semibold transition-all hover:opacity-70 text-inflix-brand"
          >
            ← Back to Home
          </Link>
        </div>
      </section>
    </section>
  );
}
