"use client";

import Hero from "./Hero";
import CardsSection from "@/layout/Cards/CardsSection";
import HomeCustomSectionBlock from "./HomeCustomSectionBlock";

/**
 * Renders a single client-side home block (hero, cards, or custom section).
 * Used by the server-rendered page so server components (OurServices, TechLogoLoop, Testimonials) can be interleaved in the correct order.
 */
export default function HomeBlockRenderer({ block, heroData, index }) {
  if (!block) return null;
  if (block.type === "hero") {
    return <Hero key="hero" heroData={heroData} />;
  }
  if (block.type === "cards") {
    return <CardsSection key="cards" />;
  }
  if (block.type === "custom" && block.data) {
    return <HomeCustomSectionBlock key={`custom-${index}`} sec={block.data} />;
  }
  return null;
}
