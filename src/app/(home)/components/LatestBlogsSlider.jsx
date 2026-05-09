"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import BlogCard from "@/app/blog/components/BlogCard";

function getVisibleCount() {
  if (typeof window === "undefined") return 1;
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1024) return 2;
  return 3;
}

export default function LatestBlogsSlider({ blogs = [] }) {
  const list = Array.isArray(blogs) ? blogs : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const updateVisible = () => setVisibleCount(getVisibleCount());
    updateVisible();
    window.addEventListener("resize", updateVisible);
    return () => window.removeEventListener("resize", updateVisible);
  }, []);

  const maxIndex = Math.max(0, list.length - visibleCount);
  const visibleBlogs = list.slice(currentIndex, currentIndex + visibleCount);
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < maxIndex;

  const goPrev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const goNext = () => setCurrentIndex((i) => Math.min(maxIndex, i + 1));

  if (list.length === 0) return null;

  return (
    <section className="py-20 bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-left mb-12">
          <p className="text-sm font-semibold tracking-widest text-blue-600 uppercase mb-3">
            From our blog
          </p>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">
            Latest insights &amp; tips
          </h2>
          <p className="text-gray-600 max-w-2xl">
            Stay up to date with our latest articles on digital strategy, development, and more.
          </p>
        </div>

        <div className="relative">
          {list.length > visibleCount && (
            <>
              <button
                type="button"
                onClick={goPrev}
                disabled={!canPrev}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 md:-translate-x-2 z-10 w-12 h-12 md:w-10 md:h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-inflix-brand active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none touch-manipulation"
                aria-label="Previous post"
              >
                <HiChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={!canNext}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 md:translate-x-2 z-10 w-12 h-12 md:w-10 md:h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-inflix-brand active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none touch-manipulation"
                aria-label="Next post"
              >
                <HiChevronRight size={24} />
              </button>
            </>
          )}
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 overflow-hidden"
            role="region"
            aria-label="Latest blog posts"
          >
            {visibleBlogs.map((blog) => (
              <BlogCard key={blog._id} blog={blog} href={`/${blog.slug}`} variant="compact" />
            ))}
          </div>
        </div>

        <div className="text-center mt-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white bg-inflix-brand hover:opacity-90 transition-opacity"
          >
            View all posts
          </Link>
        </div>
      </div>
    </section>
  );
}
