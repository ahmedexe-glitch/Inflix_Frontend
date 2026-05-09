"use client";

import React from "react";
import { otherUsefulLinksData } from "@/config/otherUsefulLinksData";
import Link from "next/link";
import { getOtherLinkLabel } from "@/layout/Footer/otherLinkUtils";

const DEFAULT_ICON = "📄";

const OtherUsefulLinksList = ({ otherLinks: otherLinksProp = null }) => {
  const useApiLinks = otherLinksProp && Array.isArray(otherLinksProp) && otherLinksProp.length > 0;
  const links = useApiLinks
    ? otherLinksProp.map((l) => ({
        id: l.slug,
        slug: l.slug,
        title: l.title || "",
        description: l.description || l.shortDescription || "",
        icon: DEFAULT_ICON,
      }))
    : otherUsefulLinksData.links;

  return (
    <div className="bg-white">
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-900">
            Other Useful Links
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            Choose from our wide range of specialized services designed to meet
            your business requirements.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {links.map((link) => (
              <Link
                key={link.id || link.slug}
                href={useApiLinks ? `/other-useful-links/${link.slug}` : `/${link.slug}`}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden group"
              >
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300">
                  {link.icon}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {getOtherLinkLabel(link)}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    {link.description}
                  </p>
                  <button className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2 transition">
                    Learn More
                    <span>→</span>
                  </button>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Transform Your Business?
          </h2>
          <p className="text-lg text-gray-100 mb-8">
            Contact our team today to discuss which service is perfect for your
            needs.
          </p>
          <button className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-8 rounded transition">
            Get in Touch
          </button>
        </div>
      </section>
    </div>
  );
};

export default OtherUsefulLinksList;
