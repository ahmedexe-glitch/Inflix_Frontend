"use client";

import React from "react";
import Link from "next/link";
import { IoIosCheckmarkCircle } from "react-icons/io";
import { motion } from "framer-motion";

function HeadingWithLastWordHighlight({ text, defaultText = "Technologies We Use" }) {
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

export default function ServiceTechnologiesSection({ service }) {
  if (!service) return null;

  const technologiesHeading =
    service.technologiesHeading ??
    (service.technologiesHeadingMain != null || service.technologiesHeadingHighlight != null
      ? [service.technologiesHeadingMain, service.technologiesHeadingHighlight].filter(Boolean).join(" ").trim()
      : "Technologies We Use");

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.h2
          initial={{ opacity: 1, y: 0 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-2xl md:text-3xl font-bold mb-12 text-center text-inflix-primary"
        >
          <HeadingWithLastWordHighlight text={technologiesHeading} defaultText="Technologies We Use" />
        </motion.h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.isArray(service.technologies) && service.technologies.length > 0 ? (
            service.technologies.map((tech, index) => {
              const title = typeof tech === "string" ? tech : (tech?.title ?? "");
              const description = typeof tech === "object" && tech && "description" in tech ? (tech.description ?? "") : "";
              const buttonText = (typeof tech === "object" && tech && (tech.buttonText ?? tech.button_text ?? "")) ? String(tech.buttonText ?? tech.button_text ?? "").trim() : "";
              const buttonUrl = (typeof tech === "object" && tech && (tech.buttonUrl ?? tech.button_url ?? "")) ? String(tech.buttonUrl ?? tech.button_url ?? "").trim() : "";
              const hasButton = Boolean(buttonText);
              const href = buttonUrl || "#";
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 1, y: 0 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  className="p-6 rounded-xl border border-inflix bg-white shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <IoIosCheckmarkCircle size={20} className="shrink-0 text-inflix-brand" aria-hidden />
                    <h3 className="font-semibold text-lg text-inflix-primary">
                      {title}
                    </h3>
                  </div>
                  {description ? (
                    <p className="text-sm leading-relaxed text-inflix-muted">
                      {description}
                    </p>
                  ) : null}
                  {hasButton ? (
                    href.startsWith("http") ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full mt-3 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-inflix-brand hover:opacity-90 transition-opacity text-center"
                      >
                        {buttonText}
                      </a>
                    ) : (
                      <Link
                        href={href}
                        className="block w-full mt-3 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-inflix-brand hover:opacity-90 transition-opacity text-center"
                      >
                        {buttonText}
                      </Link>
                    )
                  ) : null}
                </motion.div>
              );
            })
          ) : (
            <p className="text-inflix-muted">No technologies listed.</p>
          )}
        </div>
      </div>
    </section>
  );
}
