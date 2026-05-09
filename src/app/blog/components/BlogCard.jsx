"use client";

import Link from "next/link";
import Image from "next/image";
import { getBlogCardImage } from "@/app/blog/utils/getBlogCardImage";

const FALLBACK_IMAGE_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect fill='%23e5e7eb' width='400' height='200'/%3E%3Ctext fill='%239ca3af' font-family='sans-serif' font-size='18' x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'%3ENo image%3C/text%3E%3C/svg%3E";

export default function BlogCard({ blog, href, variant = "default" }) {
  if (!blog) return null;

  const isCompact = variant === "compact";
  const imageSrc = getBlogCardImage(blog);
  const alt = blog.imageAlt?.trim() || (blog.title ? `Blog: ${blog.title}` : "Blog post");
  const imgWidth = Math.max(1, Number(blog.imageWidth) || 400);
  const imgHeight = Math.max(1, Number(blog.imageHeight) || 200);

  return (
    <Link href={href} className="block h-full">
      <article className="rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer h-full flex flex-col bg-inflix-white">
        <div className={`relative overflow-hidden bg-gray-200 ${isCompact ? "h-40" : "h-48"}`}>
          <Image
            src={imageSrc}
            alt={alt}
            width={imgWidth}
            height={imgHeight}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            unoptimized={!!(imageSrc?.startsWith("http") && !imageSrc.includes("res.cloudinary.com"))}
            onError={(event) => {
              event.target.src = FALLBACK_IMAGE_SVG;
            }}
          />
          {(() => {
            const cats = Array.isArray(blog.categories) && blog.categories.length > 0
              ? blog.categories
              : blog.category
                ? [blog.category]
                : [];
            if (cats.length === 0) return null;
            return (
              <div className={`flex flex-wrap gap-1 absolute ${isCompact ? "top-2 left-2" : "top-3 left-3"}`}>
                {cats.map((c) => (
                  <span
                    key={c}
                    className={`rounded-md text-xs font-semibold text-white bg-inflix-brand ${isCompact ? "px-2 py-0.5" : "px-2.5 py-1"}`}
                  >
                    {c}
                  </span>
                ))}
              </div>
            );
          })()}
        </div>

        <div className={`flex flex-col flex-1 ${isCompact ? "p-4" : "p-6"}`}>
          <h3
            className={`${isCompact ? "text-lg" : "text-xl"} font-bold mb-2 line-clamp-2 text-inflix-primary`}
          >
            {blog.title}
          </h3>
          <p
            className={`text-sm flex-1 text-inflix-muted ${isCompact ? "mb-3 line-clamp-2" : "mb-4 line-clamp-3"}`}
          >
            {blog.description}
          </p>
          <div className="flex justify-between items-center mt-auto">
            <p className="text-xs text-gray-600">
              {blog.createdAt
                ? new Date(blog.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })
                : ""}
            </p>
            <span className="text-sm font-semibold text-inflix-brand">
              Read More →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
