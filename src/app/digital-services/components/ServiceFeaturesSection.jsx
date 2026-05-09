"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { motion } from "framer-motion";
import Button from "@/ui/Button";

const DEFAULT_FEATURES_IMAGE =
  "https://xpertprime.com/wp-content/uploads/2025/10/meta-3-1-6-1536x1102.png";

function HeadingWithLastWordHighlight({ text, defaultText = "KEY FEATURES" }) {
  const raw = (text ?? defaultText).trim() || defaultText;
  const parts = raw.split(/\s+/).filter(Boolean);
  const rest = parts.slice(0, -1).join(" ");
  const last = parts[parts.length - 1] ?? "";
  return (
    <>
      {rest ? <span className="text-inflix-primary">{rest}</span> : null}
      {rest && last ? " " : null}
      {last ? <span className="inflix-highlight-span">{last}</span> : null}
    </>
  );
}

export default function ServiceFeaturesSection({ service }) {
  if (!service) return null;

  const imageSrc = service.featuresImage?.trim() || DEFAULT_FEATURES_IMAGE;
  const imageAlt = service.featuresImageAlt?.trim() || `${service.title ?? "Service"} - Inflix`;
  const width = typeof service.featuresImageWidth === "number" && service.featuresImageWidth > 0
    ? service.featuresImageWidth
    : 560;
  const height = typeof service.featuresImageHeight === "number" && service.featuresImageHeight > 0
    ? service.featuresImageHeight
    : 420;
  const featuresHeading =
    service.featuresHeading ??
    (service.featuresHeadingMain != null || service.featuresHeadingHighlight != null
      ? [service.featuresHeadingMain, service.featuresHeadingHighlight].filter(Boolean).join(" ").trim()
      : "KEY FEATURES");

  return (
    <section className="py-12 md:py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-3xl p-8 md:p-12 shadow-xl bg-white"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <HeadingWithLastWordHighlight text={featuresHeading} defaultText="KEY FEATURES" />
            </h2>
            <p className="text-base md:text-lg capitalize mb-8 leading-relaxed border-b border-inflix pb-6 text-inflix-muted">
              {service.featuresDescription || service.fullDescription}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {Array.isArray(service.features) && service.features.length > 0 ? (
                service.features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 1, y: 0 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                  >
                    <h3 className="font-semibold capitalize text-base md:text-lg text-inflix-primary">
                      {feature}
                    </h3>
                  </motion.div>
                ))
              ) : (
                <p className="text-inflix-muted">No features available.</p>
              )}
            </div>
            <Link href="/contact-us">
              <Button variant="primary" size="md" icon={FaArrowRight}>
                Contact Us
              </Button>
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="hidden lg:flex justify-center"
          >
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={width}
              height={height}
              className="object-contain"
              priority
              unoptimized={!(imageSrc.includes("res.cloudinary.com"))}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
