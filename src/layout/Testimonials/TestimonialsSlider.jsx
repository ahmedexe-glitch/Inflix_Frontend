"use client";

import { useRef } from "react";
import Image from "next/image";
import { FaStar, FaRegStar } from "react-icons/fa";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

function TestimonialCard({ testimonial }) {
  return (
    <div className="flex-none w-[min(100%,320px)] sm:w-[340px] p-6 rounded-2xl bg-white border border-gray-200 shadow-md hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
      <p className="text-gray-700 text-sm md:text-base leading-relaxed mb-6 flex-1">
        "{testimonial.content}"
      </p>
      <div className="h-0.5 bg-linear-to-r from-blue-600 via-blue-400 to-transparent mb-5" />
      <div className="flex items-center gap-4">
        <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-300 bg-slate-200 flex items-center justify-center shrink-0">
          {testimonial.avatar && testimonial.avatar.startsWith("http") ? (
            <Image
              src={testimonial.avatar}
              alt={`${testimonial.name} - Inflix client testimonial`}
              fill
              className="object-cover"
              sizes="48px"
              priority={false}
            />
          ) : (
            <span className="text-lg font-semibold text-slate-600">
              {(testimonial.name || "?").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <p className="font-semibold text-gray-900">{testimonial.name}</p>
          <p className="text-xs text-gray-500">Verified Client</p>
          <div
            className="flex items-center gap-0.5 mt-1"
            role="img"
            aria-label={`${testimonial.rating ?? 5} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((star) =>
              star <= (testimonial.rating ?? 5) ? (
                <FaStar key={star} className="w-4 h-4 text-amber-500" aria-hidden />
              ) : (
                <FaRegStar key={star} className="w-4 h-4 text-amber-500/40" aria-hidden />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSlider({ testimonials = [] }) {
  const scrollRef = useRef(null);
  const list = Array.isArray(testimonials) ? testimonials : [];

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    const cardWidth = typeof window !== "undefined" && window.innerWidth < 640 ? 320 + 24 : 340 + 24;
    const amount = dir === "left" ? -cardWidth : cardWidth;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  if (list.length === 0) return null;

  return (
    <div className="relative -mx-4 sm:mx-0">
      {list.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-[#203DA2] active:scale-95 transition-all hidden sm:flex"
            aria-label="Previous testimonial"
          >
            <HiChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-[#203DA2] active:scale-95 transition-all hidden sm:flex"
            aria-label="Next testimonial"
          >
            <HiChevronRight size={22} />
          </button>
        </>
      )}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto overflow-y-hidden scroll-smooth scrollbar-hide pb-2 snap-x snap-mandatory px-4 sm:px-12"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        role="region"
        aria-label="Testimonials"
      >
        {list.map((testimonial) => (
          <div key={testimonial._id} className="snap-center shrink-0">
            <TestimonialCard testimonial={testimonial} />
          </div>
        ))}
      </div>
    </div>
  );
}
