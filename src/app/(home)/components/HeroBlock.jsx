/**
 * Server-rendered hero. No "use client" — visible without JavaScript.
 */
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { heroConfig } from "@/config/heroConfig";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

const DEFAULT_STATS = [
  { target: 250, suffix: "+", label: "Projects Completed" },
  { target: 50, suffix: "+", label: "Total Consultants" },
  { target: 100, suffix: "%", label: "Satisfied Customers" },
];

export default function HeroBlock({ heroData = null }) {
  const fallback = heroConfig.slides?.[0];
  const slide = heroData?.title
    ? {
        title: heroData.title,
        subtitle: heroData.subtitle ?? "",
        description: heroData.description ?? "",
        buttonText: heroData.buttonText ?? "Contact Us",
        buttonUrl: (heroData.buttonUrl || "").trim() || "/digital-services",
        imageUrl: heroData.imageUrl || heroData.image,
        image: heroData.image || heroData.imageUrl || "/heroimageone.jpg",
        imageAlt: heroData.imageAlt ?? null,
        imageWidth: heroData.imageWidth ?? null,
        imageHeight: heroData.imageHeight ?? null,
      }
    : fallback
      ? {
          title: fallback.title,
          subtitle: fallback.subtitle ?? "",
          description: fallback.description ?? "",
          buttonText: fallback.buttonText ?? "Contact Us",
          buttonUrl: "/digital-services",
          imageUrl: fallback.image,
          image: fallback.image || "/heroimageone.jpg",
        }
      : null;

  if (!slide?.title) return null;

  const heroImageUrl = slide.imageUrl || slide.image || "";
  const optWidth = slide.imageWidth && slide.imageWidth > 0 ? slide.imageWidth : 1200;
  const optHeight = slide.imageHeight && slide.imageHeight > 0 ? slide.imageHeight : null;
  const cloudinaryOpts = { width: optWidth, crop: "fill" };
  if (optHeight) cloudinaryOpts.height = optHeight;
  const optimizedHeroUrl =
    heroImageUrl?.includes("cloudinary.com")
      ? getCloudinaryOptimizedUrl(heroImageUrl, cloudinaryOpts)
      : heroImageUrl;
  const imageSrc = optimizedHeroUrl || "/heroimageone.jpg";
  const heroAlt = slide.imageAlt && String(slide.imageAlt).trim() ? slide.imageAlt : (slide.title ? `${slide.title} - Inflix hero banner` : "Inflix hero banner");
  const stats = heroConfig.stats ?? DEFAULT_STATS;

  const buttonHref =
    slide.buttonUrl?.startsWith("http")
      ? slide.buttonUrl
      : slide.buttonUrl?.startsWith("/")
        ? slide.buttonUrl
        : `/${slide.buttonUrl || "digital-services"}`;

  const rawTitle = (slide.title || "").trim();
  const titleWithSpaces = rawTitle.includes(" ") ? rawTitle : rawTitle.replace(/([a-z])([A-Z])/g, "$1 $2");
  const normalizedTitle = titleWithSpaces.replace(/\binflix\b/gi, "Inflix");
  const titleWords = normalizedTitle.split(/\s+/).filter(Boolean);

  return (
    <section
      className="relative w-full h-[70vh] min-h-[500px] max-h-[90vh] flex flex-col p-4 lg:px-8 overflow-hidden"
    >
      <div className="absolute inset-2 lg:inset-4 rounded-2xl overflow-hidden hero-curve">
        <Image
          src={imageSrc}
          alt={heroAlt}
          fill
          fetchPriority="high"
          priority
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/80" />
      </div>

      <div className="relative z-10 flex flex-col flex-1 min-h-0 max-w-7xl mx-auto px-6 lg:px-8 w-full">
        <div className="flex-1 flex items-center">
          <div className="max-w-2xl">
            <div className="text-xs sm:text-sm font-semibold tracking-widest mb-4 inflix-blue-400">
              {slide.subtitle}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6 flex flex-wrap text-inflix-white">
              {titleWords.map((word, idx) => (
                <React.Fragment key={idx}>
                  <span className="mr-2">{word}</span>
                  {idx < titleWords.length - 1 ? " " : null}
                </React.Fragment>
              ))}
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed mb-8 max-w-xl text-inflix-light-gray">
              {slide.description || ""}
            </p>
            <Link
              href={buttonHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium text-white bg-[#203DA2] hover:opacity-90 transition-opacity"
            >
              {slide.buttonText || "Contact Us"}
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>

        <div className="min-h-[100px] flex items-end justify-center px-4 pb-6 sm:justify-end sm:pr-8 lg:pr-9">
          <div className="grid grid-cols-3 gap-3 counter-wrapper max-w-xs sm:max-w-none">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-lg sm:text-3xl lg:text-5xl font-bold text-white mb-2">
                  {stat.target}
                  <span>{stat.suffix}</span>
                </div>
                <p className="text-xs sm:text-sm text-white font-medium mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
