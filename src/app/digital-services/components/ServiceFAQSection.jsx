"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

export default function ServiceFAQSection({ faq = [] }) {
  const [openIndex, setOpenIndex] = useState(null);

  const items = Array.isArray(faq) ? faq.filter((item) => (item.question || "").trim() || (item.answer || "").trim()) : [];
  if (items.length === 0) return null;

  return (
    <section className="py-12 md:py-16 px-4 bg-white">
      <div className="max-w-4xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold mb-8 text-center"
        >
          <span className="text-inflix-primary">Frequently </span>
          <span className="inflix-highlight-span">Asked Questions</span>
        </motion.h2>
        <div className="space-y-3">
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            const question = (item.question || "").trim();
            const answer = (item.answer || "").trim();
            if (!question && !answer) return null;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="rounded-xl border border-inflix/20 bg-inflix-light/30 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-inflix-primary hover:bg-inflix-light/50 transition-colors"
                >
                  <span className="flex-1">{question || "Question"}</span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 text-inflix-brand transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && answer && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-0 text-inflix-muted leading-relaxed whitespace-pre-line">
                        {answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
