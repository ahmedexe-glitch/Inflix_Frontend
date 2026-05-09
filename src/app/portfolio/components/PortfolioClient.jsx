"use client";

import React, { useState, useEffect } from "react";
import { getPortfolio, getPortfolioSectionConfig } from "@/app/portfolio/services/portfolioService";
import Image from "next/image";

const DEFAULT_HERO_TITLE = "Inflix";
const DEFAULT_HERO_HIGHLIGHT = "Portfolio";
const DEFAULT_HERO_DESCRIPTION =
  "A curated selection of digital solutions crafted to drive growth, elevate brands, and deliver measurable impact. Each project reflects Inflix's data-driven approach, strategic thinking, and commitment to innovation.";

export default function PortfolioClient({
  initialPortfolioData = null,
  initialSectionConfig = null,
}) {
  const [portfolioData, setPortfolioData] = useState(initialPortfolioData ?? []);
  const [sectionConfig, setSectionConfig] = useState(
    initialSectionConfig ?? {
      heroTitle: DEFAULT_HERO_TITLE,
      heroHighlight: DEFAULT_HERO_HIGHLIGHT,
      heroDescription: DEFAULT_HERO_DESCRIPTION,
    }
  );
  const [loading, setLoading] = useState(initialPortfolioData === undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialPortfolioData !== undefined) {
      setPortfolioData(initialPortfolioData ?? []);
      setSectionConfig(
        initialSectionConfig ?? {
          heroTitle: DEFAULT_HERO_TITLE,
          heroHighlight: DEFAULT_HERO_HIGHLIGHT,
          heroDescription: DEFAULT_HERO_DESCRIPTION,
        }
      );
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      try {
        setLoading(true);
        const [data, config] = await Promise.all([
          getPortfolio(),
          getPortfolioSectionConfig().catch(() => null),
        ]);
        setPortfolioData(data ?? []);
        if (config) {
          setSectionConfig({
            heroTitle: config.heroTitle ?? DEFAULT_HERO_TITLE,
            heroHighlight: config.heroHighlight ?? DEFAULT_HERO_HIGHLIGHT,
            heroDescription: config.heroDescription ?? DEFAULT_HERO_DESCRIPTION,
          });
        }
      } catch (err) {
        console.error("Failed to fetch portfolio data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [initialPortfolioData, initialSectionConfig]);

  if (error) {
    return (
      <section className="px-4 sm:px-6 lg:px-8 py-24 max-w-7xl mx-auto">
        <div className="text-center">
          <p className="text-red-600">Failed to load portfolio: {error}</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="px-4 sm:px-6 lg:px-8 py-24 max-w-7xl mx-auto">
        <div className="text-center text-gray-500">Loading portfolio...</div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-24 max-w-6xl mx-auto">
      <div className="mb-16 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
          {sectionConfig.heroTitle}{" "}
          <span className="text-[#203DA2]">{sectionConfig.heroHighlight}</span>
        </h1>
        <p className="text-gray-600 mt-6 max-w-7xl mx-auto text-lg leading-relaxed whitespace-pre-line">
          {sectionConfig.heroDescription}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-4 lg:gap-8">
        {portfolioData.map((item, index) => (
          <div
            key={item._id}
            role="button"
            tabIndex={0}
            onClick={() => {
              if (item.url) window.open(item.url, "_blank");
            }}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && item.url) {
                window.open(item.url, "_blank");
              }
            }}
            className="group w-full cursor-pointer rounded-2xl border border-[#E5E5E5] bg-[#E5E5E5] p-7 flex flex-col justify-between transition-all duration-300 hover:bg-[#202127]"
          >
            {item.icon ? (
              <div className="relative h-20 w-20 rounded-md overflow-hidden">
                <Image
                  src={item.icon}
                  alt={
                    (item.iconAlt && String(item.iconAlt).trim()) ||
                    `${item.title || "Project"} icon`
                  }
                  width={Math.max(1, Number(item.iconWidth) || 80)}
                  height={Math.max(1, Number(item.iconHeight) || 80)}
                  className="object-contain w-full h-full"
                  unoptimized={!item.icon?.includes("cloudinary.com")}
                />
              </div>
            ) : (
              <svg
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 24 24"
                className="h-12 w-12 text-[#203DA2] group-hover:text-[#E5E5E5] transition-colors"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            )}
            <div className="mt-6">
              <h3 className="text-2xl font-bold text-black/80 group-hover:text-white transition-colors">
                {item.title}
              </h3>
              <p className="mt-3 text-sm text-gray-600 group-hover:text-gray-400 transition-colors leading-relaxed">
                {item.tag}
              </p>
            </div>
            <p className="self-end mt-8 text-5xl font-bold [-webkit-text-stroke:1px_#203DA2] [-webkit-text-fill-color:transparent] group-hover:[-webkit-text-stroke:1px_#FFFFFF] group-hover:[-webkit-text-fill-color:#FFFFFF]">
              {String(index + 1).padStart(2, "0")}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
