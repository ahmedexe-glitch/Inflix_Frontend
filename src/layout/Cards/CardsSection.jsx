"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { getCardIcon } from "@/config/cardIcons";
import { getCards } from "./services/cardsService";

function normalizeCards(data) {
  if (!data || !Array.isArray(data) || data.length === 0) return [];
  const seen = new Set();
  return data
    .map((c) => {
      const id = String(c._id?.$oid ?? c._id ?? c.id ?? "");
      return {
        id,
        _id: id,
        title: c.title || c.heading || "",
        description: c.description || "",
        icon: c.icon || "MdVerifiedUser",
        url: (c.url || "").trim() || null,
        buttonText: (c.buttonText || "").trim() || null,
        buttonUrl: (c.buttonUrl || "").trim() || null,
      };
    })
    .filter((c) => {
      if (!c._id || seen.has(c._id)) return false;
      seen.add(c._id);
      return true;
    });
}

export default function CardsSection() {
  const [cardsData, setCardsData] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await getCards();
        setCardsData(normalizeCards(Array.isArray(raw) ? raw : []));
      } catch (e) {
        console.error("Cards section load failed:", e);
      }
    };
    load();
  }, []);

  if (cardsData.length === 0) return null;

  return (
    <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="cards-section-heading">
      <div className="max-w-7xl mx-auto">
        <h2 id="cards-section-heading" className="sr-only">
          Why Choose Us
        </h2>
        <motion.div
          className="grid gap-6 sm:gap-6 md:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full"
        >
          {cardsData.map((card) => {
            const isLink = Boolean(card.url);
            const cardContent = (
            <motion.div
              key={card._id ?? card.id}
              className="group relative bg-white rounded-2xl p-6 sm:p-7 md:p-8
                shadow-lg border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-2xl hover:border-blue-300
                min-h-auto flex flex-col justify-between h-full"
              whileHover={{ y: -16, transition: { duration: 0.3 } }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div className="absolute inset-0 bg-linear-to-br from-blue-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex-1 flex flex-col">
                  <motion.div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center mb-3 sm:mb-4
                      bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600 transition-colors duration-300"
                    whileHover={{ scale: 1.1 }}
                  >
                    {(() => {
                      const IconComponent = getCardIcon(card.icon);
                      return <IconComponent size={24} aria-hidden />;
                    })()}
                  </motion.div>

                  <motion.h3
                    className="text-base sm:text-lg md:text-xl font-bold text-gray-900 group-hover:text-white mb-2 sm:mb-3 line-clamp-2 transition-colors duration-300"
                    whileHover={{ letterSpacing: "0.5px" }}
                  >
                    {card.title}
                  </motion.h3>

                  <motion.p className="text-sm sm:text-sm md:text-base text-gray-600 group-hover:text-white line-clamp-3 transition-colors duration-300 leading-relaxed">
                    {card.description}
                  </motion.p>

                  {card.buttonText && (
                    <motion.div className="mt-4 shrink-0 flex justify-start">
                      {card.buttonUrl ? (
                        card.buttonUrl.startsWith("/") ? (
                          <Link
                            href={card.buttonUrl}
                            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium
                              bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600
                              border-2 border-blue-600 transition-all duration-300"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {card.buttonText}
                          </Link>
                        ) : (
                          <a
                            href={card.buttonUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium
                              bg-blue-600 text-white group-hover:bg-white group-hover:text-blue-600
                              border-2 border-blue-600 transition-all duration-300"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {card.buttonText}
                          </a>
                        )
                      ) : (
                        <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white border-2 border-blue-600">
                          {card.buttonText}
                        </span>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>

              <motion.div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 inflix-card-overlay" />
            </motion.div>
            );
            const isInternal = isLink && card.url.startsWith("/");
            return isLink ? isInternal ? (
              <Link key={card._id ?? card.id} href={card.url} className="block h-full" style={{ textDecoration: "none", color: "inherit" }}>
                {cardContent}
              </Link>
            ) : (
              <a key={card._id ?? card.id} href={card.url} className="block h-full" style={{ textDecoration: "none", color: "inherit" }}>
                {cardContent}
              </a>
            ) : (
              cardContent
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
