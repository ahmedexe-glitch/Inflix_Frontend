"use client";

import { useState } from "react";

export default function HomeFaqBlock({ faq = [], faqSectionConfig = {} }) {
  const [openIndex, setOpenIndex] = useState(null);
  const items = Array.isArray(faq) ? faq.filter((item) => (item?.question || "").trim() || (item?.answer || "").trim()) : [];
  const sectionTitle = (faqSectionConfig?.sectionTitle ?? "").trim() || "FAQ";
  const sectionSubtitle = (faqSectionConfig?.sectionSubtitle ?? "").trim() || "Frequently Asked Questions";

  if (items.length === 0) return null;

  return (
    <section className="w-full py-14 md:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAFAFA]">
      <div className="max-w-4xl mx-auto">
        {sectionSubtitle && (
          <p className="text-xs md:text-sm font-semibold text-blue-600 uppercase tracking-widest mb-2">
            {sectionSubtitle}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-10 md:mb-12">
          {sectionTitle}
        </h2>
        <div className="space-y-2">
          {items.map((item, index) => {
            const question = (item.question ?? "").trim() || "Question";
            const answer = (item.answer ?? "").trim() || "";
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between gap-4 text-left px-4 py-4 sm:px-5 sm:py-5 font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg pr-2">{question}</span>
                  <span className="text-gray-500 shrink-0 text-xl leading-none">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {answer && (
                  <div
                    className={`overflow-hidden transition-all duration-200 ${isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}`}
                    aria-hidden={!isOpen}
                  >
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0 text-gray-600 text-sm sm:text-base leading-relaxed border-t border-gray-100">
                      {answer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
