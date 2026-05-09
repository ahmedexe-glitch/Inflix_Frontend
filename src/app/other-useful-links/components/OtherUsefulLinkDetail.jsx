"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { getFooterUncached } from "@/layout/Footer/services/footerService";
import { getCloudinaryOptimizedUrl } from "@/utils/cloudinary";
import { MdVerified } from "react-icons/md";

const OtherUsefulLinkDetail = ({ slug, link: initialLink = null }) => {
  const [link, setLink] = useState(initialLink);
  const [loading, setLoading] = useState(initialLink === undefined && slug != null);
  const [error, setError] = useState(null);

  // Always fetch fresh footer data on the client when we have a slug, so
  // imageAlt/imageWidth/imageHeight (and image) are never stale from server cache.
  useEffect(() => {
    if (!slug) {
      if (initialLink != null) setLink(initialLink);
      setLoading(false);
      return;
    }
    const fetchLinkData = async () => {
      try {
        if (initialLink == null) setLoading(true);
        const response = await getFooterUncached({ cacheBust: true });

        if (response && response.data && response.data.length > 0) {
          const footerData = response.data[0];
          const foundLink = footerData.otherLinks?.find(
            (item) => item.slug === slug,
          );

          if (foundLink) {
            setLink(foundLink);
          } else {
            setError("Link not found");
          }
        }
      } catch (err) {
        console.error("Error fetching footer data:", err);
        setError(err.message);
        if (initialLink != null) setLink(initialLink);
      } finally {
        setLoading(false);
      }
    };

    fetchLinkData();
  }, [slug]);

  if (loading) {
    return null;
  }

  if (!link || error) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-3xl font-semibold mb-3 text-inflix-primary">
          Service Not Found
        </h1>
        <p className="mb-6 text-inflix-muted">
          {error || "The service you're looking for doesn't exist."}
        </p>
        <Link
          href="/other-useful-links"
          className="font-medium text-inflix-brand"
        >
          Back to Other Useful Links
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-inflix-white">
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT */}
          <div>
            <h1 className="text-4xl font-bold mb-6 text-inflix-primary">
              {link.title}
            </h1>

            <p className="text-lg leading-relaxed text-inflix-muted">
              {link.description}
            </p>
          </div>

          {/* RIGHT IMAGE - key forces remount when alt/width/height update after fetch */}
          <div className="flex justify-center lg:justify-end">
            <Image
              key={`${link.slug}-${link.imageAlt ?? ""}-${link.imageWidth ?? ""}-${link.imageHeight ?? ""}`}
              src={getCloudinaryOptimizedUrl(
                link.image ||
                "https://inflix.co.uk/wp-content/uploads/2024/05/file-1-1024x1024.png",
                { width: Math.max(1, Number(link.imageWidth) || 600) }
              )}
              alt={
                (link.imageAlt && String(link.imageAlt).trim()) ||
                (link.title ? `${link.title} - INFLIX` : "INFLIX digital services and IT solutions illustration")
              }
              width={Math.max(1, Number(link.imageWidth) || 630)}
              height={Math.max(1, Number(link.imageHeight) || 630)}
              className="object-contain"
            />
          </div>
        </div>
      </section>

      {/* ===== CARDS / SERVICES ===== */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        {link.cards && link.cards.length > 0 && (
          <>
            <h2 className="text-3xl font-bold mb-12 text-inflix-primary">
              Our Services
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {link.cards.map((card, index) => (
                <div
                  key={index}
                  className="p-6 rounded-xl border border-inflix bg-inflix-white transition-all hover:shadow-lg hover:-translate-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <MdVerified size={22} className="text-inflix-brand" />

                    <h3 className="text-xl font-semibold text-inflix-primary">
                      {card.title}
                    </h3>
                  </div>

                  <p className="leading-relaxed text-inflix-muted">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default OtherUsefulLinkDetail;
