"use client";

import { useState, useEffect } from "react";
import { getHero, getHomePageCustomSections, getHomePageFaq } from "../services/homePageService";
import LoadingSkeleton from "@/ui/LoadingSkeleton";
import Hero from "./Hero";
import CardsSection from "@/layout/Cards/CardsSection";
import { buildHomeBlocks } from "../utils/homeBlockOrder";
import HomeCustomSectionBlock from "./HomeCustomSectionBlock";
import HomeFaqBlock from "./HomeFaqBlock";

function normalizeHero(response) {
  let heroContent = Array.isArray(response?.data)
    ? response.data[0]
    : response?.data || response;
  if (Array.isArray(heroContent) && heroContent.length > 0) heroContent = heroContent[0];
  return heroContent && heroContent.title && heroContent.description
    ? {
        title: heroContent.title,
        subtitle: heroContent.subtitle || "",
        description: heroContent.description,
        buttonText: heroContent.buttonText || "Contact Us",
        buttonUrl: heroContent.buttonUrl || "",
        image: heroContent.imageUrl || "/heroimageone.jpg",
        imageUrl: heroContent.imageUrl,
        imageAlt: heroContent.imageAlt ?? null,
        imageWidth: heroContent.imageWidth ?? null,
        imageHeight: heroContent.imageHeight ?? null,
      }
    : null;
}

export default function HomePageWrapper({
  initialHeroData = null,
  initialHomeCustomSections = [],
  initialHomeFaq = null,
}) {
  const hasInitialData =
    initialHeroData !== undefined;
  const [loading, setLoading] = useState(!hasInitialData);
  const [heroData, setHeroData] = useState(initialHeroData ?? null);
  const [homeCustomSections, setHomeCustomSections] = useState(
    Array.isArray(initialHomeCustomSections) ? initialHomeCustomSections : []
  );
  const [homeFaqData, setHomeFaqData] = useState(
    initialHomeFaq && typeof initialHomeFaq === "object"
      ? initialHomeFaq
      : { faq: [], faqSectionConfig: {} }
  );

  useEffect(() => {
    if (hasInitialData) {
      setHeroData(initialHeroData ?? null);
      setHomeCustomSections(Array.isArray(initialHomeCustomSections) ? initialHomeCustomSections : []);
      if (initialHomeFaq && typeof initialHomeFaq === "object") setHomeFaqData(initialHomeFaq);
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        const [heroRes, customRes, faqRes] = await Promise.all([
          getHero().catch(() => null),
          getHomePageCustomSections().catch(() => []),
          getHomePageFaq().catch(() => ({ faq: [], faqSectionConfig: {} })),
        ]);
        setHeroData(normalizeHero(heroRes));
        setHomeCustomSections(Array.isArray(customRes) ? customRes : []);
        setHomeFaqData(faqRes && typeof faqRes === "object" ? faqRes : { faq: [], faqSectionConfig: {} });
      } catch (e) {
        console.error("Home page data load failed:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [initialHeroData, initialHomeCustomSections, initialHomeFaq]);

  if (loading) {
    return <LoadingSkeleton />;
  }

  const blocks = buildHomeBlocks(homeCustomSections);

  return (
    <>
      {blocks.map((block, i) => {
        if (block.type === "hero") return <Hero key="hero" heroData={heroData} />;
        if (block.type === "homeFaq")
          return (
            <HomeFaqBlock
              key="homeFaq"
              faq={homeFaqData.faq}
              faqSectionConfig={homeFaqData.faqSectionConfig}
            />
          );
        if (block.type === "cards") return <CardsSection key="cards" />;
        if (block.type === "ourServices") return null;
        if (block.type === "techLogoLoop") return null;
        if (block.type === "testimonials") return null;
        if (block.type === "latestBlogs") return null;
        if (block.type === "custom" && block.data) {
          return <HomeCustomSectionBlock key={`custom-${i}`} sec={block.data} />;
        }
        return null;
      })}
    </>
  );
}
