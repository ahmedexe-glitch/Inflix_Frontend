"use client";

import React from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { heroConfig } from "@/config/heroConfig";
import { IoIosArrowRoundForward } from "react-icons/io";
import Button from "@/ui/Button";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

const Counter = dynamic(() => import("./Counter"), { ssr: false });

function Hero({ heroData: heroDataProp = null }) {
  const router = useRouter();
  const slides = heroDataProp ? [heroDataProp] : heroConfig.slides;
  const stats = heroConfig.stats;
  const slide = slides && slides.length > 0 ? slides[0] : null;

  if (!slide || !slide.title) {
    return null;
  }

  const heroImageUrl = slide.imageUrl || slide.image || "";
  const optWidth = slide.imageWidth && slide.imageWidth > 0 ? slide.imageWidth : 1600;
  const optHeight = slide.imageHeight && slide.imageHeight > 0 ? slide.imageHeight : null;
  const cloudinaryOpts = { width: optWidth, crop: "fill" };
  if (optHeight) cloudinaryOpts.height = optHeight;
  const optimizedHeroUrl =
    heroImageUrl && heroImageUrl.includes("cloudinary.com")
      ? getCloudinaryOptimizedUrl(heroImageUrl, cloudinaryOpts)
      : heroImageUrl;
  const heroAlt = (slide.imageAlt || slide.alt) && String(slide.imageAlt || slide.alt).trim()
    ? (slide.imageAlt || slide.alt)
    : (slide.title ? `${slide.title} - Inflix hero banner` : "Inflix hero banner - IT solutions and website development");

  // Split title into words for animation; add spaces before capitals if title has no spaces
  const rawTitle = (slide.title || "").trim();
  const titleWithSpaces = rawTitle.includes(" ")
    ? rawTitle
    : rawTitle.replace(/([a-z])([A-Z])/g, "$1 $2");
  const normalizedTitle = titleWithSpaces.replace(/\binflix\b/gi, "Inflix");
  const titleWords = normalizedTitle.split(/\s+/).filter(Boolean);
  const lastWordIndex = titleWords.length - 1;

  return (
    <section
      className="relative w-full h-[70vh] min-h-[500px] max-h-[90vh]
     flex flex-col p-4 lg:px-8 overflow-hidden"
    >
      <div className="absolute inset-2 lg:inset-4 rounded-2xl overflow-hidden hero-curve">
        <Image
          src={optimizedHeroUrl || "/heroimageone.jpg"}
          alt={heroAlt}
          fill
          fetchPriority="high"
          priority
          sizes="(max-width: 768px) 768px, (max-width: 1200px) 1200px, 1600px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/80"></div>
      </div>

      {/* Content + stats in flow so space is reserved (no absolute = no CLS) */}
      <div className="relative z-10 flex flex-col flex-1 min-h-0 max-w-7xl mx-auto px-6 lg:px-8 w-full">
        <motion.div
          className="flex-1 flex items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="max-w-2xl">
            {/* Subtitle */}
            <div className="text-xs sm:text-sm font-semibold tracking-widest mb-4 inflix-blue-400">
              {slide.subtitle}
            </div>

            {/* Animated Title – space between spans so text content reads "Dominate the Digital Arena with Inflix" */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6 flex flex-wrap text-inflix-white">
              {titleWords.map((word, idx) => (
                <React.Fragment key={idx}>
                  {idx === lastWordIndex ? (
                    <motion.span
                      className="inline-block mr-2 relative"
                      initial={{ x: "-20%", opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{
                        x: {
                          type: "spring",
                          stiffness: 120,
                          damping: 12,
                          delay: 0.8,
                        },
                        opacity: { duration: 0.4, delay: 0.8 },
                      }}
                    >
                      {word}
                    </motion.span>
                  ) : (
                    <span className="mr-2">{word}</span>
                  )}
                  {idx < lastWordIndex ? " " : null}
                </React.Fragment>
              ))}
            </h1>

            {/* Description */}
            <p className="text-xs sm:text-sm leading-relaxed mb-8 max-w-xl text-inflix-light-gray">
              {slide.description || ""}
            </p>

            {/* CTA Button */}
            <Button
              variant="primary"
              size="sm"
              icon={IoIosArrowRoundForward}
              onClick={() => {
                const url = (slide.buttonUrl || "").trim();
                if (url) {
                  if (url.startsWith("http://") || url.startsWith("https://")) {
                    window.location.href = url;
                  } else {
                    router.push(url.startsWith("/") ? url : `/${url}`);
                  }
                } else {
                  router.push("/digital-services");
                }
              }}
            >
              {slide.buttonText || "Contact Us"}
            </Button>
          </div>
        </motion.div>

        {/* Stats: in flow with reserved height to avoid CLS */}
        <div
          className="min-h-[100px] flex items-end justify-center px-4 pb-6
            sm:justify-end sm:pr-8 lg:pr-9"
        >
          <div className="grid grid-cols-3 gap-3 counter-wrapper max-w-xs sm:max-w-none">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <Counter target={stat.target} suffix={stat.suffix} />
                <p className="text-xs sm:text-sm text-white font-medium mt-2">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
