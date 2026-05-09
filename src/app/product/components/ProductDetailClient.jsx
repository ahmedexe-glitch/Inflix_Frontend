"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import Button from "@/ui/Button";
import { MdArrowBack } from "react-icons/md";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";

function formatPrice(value) {
  if (value == null || value === "") return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return n.toFixed(2);
}

export default function ProductDetailClient({ product, otherProducts = [] }) {
  if (!product) {
    return (
      <section className="py-16 px-4 bg-[#FAFAFA] text-center">
        <h1 className="text-3xl font-bold mb-4">Product Not Found</h1>
        <Link href="/shop">
          <Button variant="primary">Back to Shop</Button>
        </Link>
      </section>
    );
  }

  return (
    <section className="py-8 px-4 sm:px-4 lg:px-6 bg-[#FAFAFA]">
      <div className="max-w-6xl mx-auto">
        <Link href="/shop" className="inline-block mb-8">
          <Button variant="outline" size="sm" icon={MdArrowBack}>
            Back to Shop
          </Button>
        </Link>

        {/* Hero image – full width, contained so image is never cropped */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10 rounded-2xl overflow-hidden bg-neutral-100 flex items-center justify-center min-h-[280px] max-h-[500px] w-full"
        >
          {product.image ? (
            <div className="relative w-full h-full min-h-[280px] max-h-[500px] aspect-[4/3] max-w-4xl mx-auto">
              <Image
                src={getCloudinaryOptimizedUrl(product.image, {
                  width: Math.max(1, Number(product.imageWidth) || 1200),
                })}
                alt={
                  (product.imageAlt && String(product.imageAlt).trim()) ||
                  (product.title ? `Product: ${product.title}` : "Product image")
                }
                fill
                sizes="(max-width: 768px) 100vw, 1200px"
                className="object-contain object-center"
                unoptimized
                priority
              />
            </div>
          ) : (
            <div className="w-full aspect-video max-h-[400px] bg-neutral-200 flex items-center justify-center text-neutral-500">
              No image
            </div>
          )}
        </motion.div>

        {/* Article body – text below image */}
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-5xl"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-4 capitalize text-gray-900 leading-tight">
            {product.title}
          </h1>

          {Array.isArray(product.tags) && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {product.tags.map((tag, i) => (
                <span
                  key={i}
                  className="text-xs font-medium px-3 py-1.5 rounded-sm bg-blue-100 text-blue-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="prose prose-lg text-neutral-600 leading-relaxed mb-10">
            <p className="whitespace-pre-line">
              {product.description}
            </p>
          </div>

          {product.whatIsIncluded && product.whatIsIncluded.length > 0 && (
            <div className="border-t border-gray-200 pt-8 mb-10">
              <h2 className="text-xl font-bold mb-4 text-gray-900">What&apos;s Included</h2>
              <ul className="space-y-3 text-neutral-600">
                {product.whatIsIncluded.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-blue-600 font-bold shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.article>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-16 mb-8 pt-10 border-t border-gray-200"
        >
          <h2 className="text-2xl font-bold mb-8 text-gray-900">Other Products</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {otherProducts.length > 0 ? (
              otherProducts.map((item) => (
                <Link
                  key={item._id || item.slug}
                  href={`/product/${item.slug || item._id}`}
                  className="group block"
                >
                  <div className="space-y-4">
                    {item.image ? (
                      <Image
                        src={getCloudinaryOptimizedUrl(item.image, { width: 600 })}
                        alt={item.title ? `Product: ${item.title}` : "Related product"}
                        width={300}
                        height={200}
                        className="w-full h-40 object-contain"
                        unoptimized={item.image?.startsWith("http") && !item.image?.includes("res.cloudinary.com")}
                        loading="lazy"
                        priority={false}
                      />
                    ) : (
                      <div className="w-full h-40 bg-neutral-200 rounded flex items-center justify-center text-neutral-500 text-sm">
                        No image
                      </div>
                    )}
                    <h3 className="font-bold">
                      {item.title || "Product"}
                    </h3>
                    <p className="text-sm text-neutral-500 line-clamp-2">
                      {item.description || ""}
                    </p>
                    {/* <span className="font-semibold">
                      $ {formatPrice(item.price)}
                    </span> */}
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-neutral-600 col-span-full">
                No other products available.
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
