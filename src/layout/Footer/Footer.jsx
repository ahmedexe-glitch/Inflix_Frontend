"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaFacebook,
  FaLinkedin,
  FaTwitter,
  FaInstagram,
  FaYoutube,
  FaGithub,
} from "react-icons/fa";
import { getServicesNavLinks } from "@/layout/OurServices/services/ourServicesService";
import { getFooter } from "./services/footerService";
import { getOtherLinkHref, getOtherLinkLabel, isExternalHref } from "./otherLinkUtils";

const SOCIAL_ICON_MAP = {
  facebook: FaFacebook,
  linkedin: FaLinkedin,
  twitter: FaTwitter,
  instagram: FaInstagram,
  youtube: FaYoutube,
  github: FaGithub,
};

const DEFAULT_LOGO =
  "https://inflix.co.uk/wp-content/uploads/2024/05/logooooooooooooo-01-e1720688697576-1024x338.png";
const DEFAULT_DESCRIPTION =
  "INFLIX is dedicated to reshaping industries through cutting-edge IT solutions. Our mission is to empower businesses with innovative strategies, ensuring growth, reliability, and excellence in every aspect of technology-driven endeavors.";

/** Static fallback when services from API are not yet available. */
const FALLBACK_SERVICES = [
  { title: "Digital Services", slug: "" },
];

/** Static fallback when other useful links from API are not yet available. */
const FALLBACK_OTHER_LINKS = [
  { title: "Home", slug: "" },
  { title: "About Us", slug: "about" },
  { title: "Contact Us", slug: "contact-us" },
  { title: "Our Services", slug: "digital-services" },
  { title: "Blog", slug: "blog" },
  { title: "Portfolio", slug: "portfolio" },
];

const Footer = ({ initialFooterData, initialServices, serverRenderedLinkSections }) => {
  const [services, setServices] = useState(
    Array.isArray(initialServices) ? initialServices.slice(0, 4) : []
  );
  const [otherLinks, setOtherLinks] = useState(
    (initialFooterData?.otherLinks ?? []).slice(0, 8)
  );
  const [footerData, setFooterData] = useState(initialFooterData ?? null);

  useEffect(() => {
    if (initialFooterData !== undefined && initialServices !== undefined) {
      setFooterData(initialFooterData ?? null);
      setOtherLinks((initialFooterData?.otherLinks ?? []).slice(0, 8));
      setServices(Array.isArray(initialServices) ? initialServices.slice(0, 4) : []);
      return;
    }
    const fetchServicesAndLinks = async () => {
      try {
        const allServices = await getServicesNavLinks();
        setServices(allServices.slice(0, 4));

        const footerResponse = await getFooter();

        if (
          footerResponse &&
          footerResponse.data &&
          footerResponse.data.length > 0
        ) {
          const data = footerResponse.data[0];
          setFooterData(data);
          setOtherLinks((data.otherLinks || []).slice(0, 8));
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      }
    };

    fetchServicesAndLinks();
  }, [initialFooterData, initialServices]);

  return (
    <footer className="bg-zinc-800 text-white py-12 px-6 min-h-[350px]">
      <div className="max-w-7xl mx-auto">
        {/* Logo and Company Section */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-12 pb-8 border-b border-gray-700 gap-8 md:gap-16">
        <div className="flex flex-col max-w-xs min-h-[160px] gap-6">
  {/* Logo */}
  <div className="w-[120px] h-[50px] flex items-center shrink-0">
    <Image
      src={footerData?.logoImage || DEFAULT_LOGO}
      alt={
        (footerData?.logoImageAlt && String(footerData.logoImageAlt).trim()) ||
        (footerData?.logoText ? `${footerData.logoText} - Inflix` : "Inflix logo - IT solutions and digital services")
      }
      width={Math.max(1, Number(footerData?.logoImageWidth) || 120)}
      height={Math.max(1, Number(footerData?.logoImageHeight) || 50)}
      className="object-contain"
      priority={false}
      unoptimized={Boolean(footerData?.logoImage && !String(footerData.logoImage).includes("res.cloudinary.com"))}
    />
  </div>

  {/* Description */}
  <p className="text-sm text-gray-300 leading-relaxed min-h-[72px]">
    {footerData?.description || DEFAULT_DESCRIPTION}
  </p>

  {/* Social Icons */}
  <div className="flex gap-4 flex-wrap">
    {(footerData?.socialIcons?.length
      ? footerData.socialIcons
      : [
          { icon: "facebook", url: "https://facebook.com" },
          {
            icon: "linkedin",
            url: "https://www.linkedin.com/company/inflixuk/posts/?feedView=all",
          },
        ]
    ).map((item, i) => {
      const IconComponent = SOCIAL_ICON_MAP[item.icon] || FaFacebook;
      return (
        <Link
          key={i}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="border-2 border-gray-400 rounded-full p-3 hover:border-white hover:text-white transition"
          aria-label={item.icon}
        >
          <IconComponent size={20} />
        </Link>
      );
    })}
  </div>
</div>


          {/* Links Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 w-full md:w-auto">
            {/* Useful Links */}
            <div>
              <h3 className="font-bold text-sm mb-4 uppercase">Useful Links</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact-us"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/digital-services"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Our Services
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shop"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Shop
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/portfolio"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    Portfolio
                  </Link>
                </li>
              </ul>
            </div>

            {/* Terms & Privacy (when content exists), Our Services, Other Useful Links */}
            {serverRenderedLinkSections ?? (
              <>
                {(footerData?.termsAndConditions?.trim() || footerData?.privacyPolicy?.trim()) && (
                  <div>
                    <h3 className="font-bold text-sm mb-4 uppercase">Terms & Privacy</h3>
                    <ul className="space-y-2">
                      {footerData?.termsAndConditions?.trim() && (
                        <li>
                          <Link
                            href="/terms-and-conditions"
                            className="text-gray-300 text-sm hover:text-white transition"
                          >
                            Terms and Conditions
                          </Link>
                        </li>
                      )}
                      {footerData?.privacyPolicy?.trim() && (
                        <li>
                          <Link
                            href="/privacy-policy"
                            className="text-gray-300 text-sm hover:text-white transition"
                          >
                            Privacy Policy
                          </Link>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-sm mb-4 uppercase">Our Services</h3>
                  <ul className="space-y-2">
                    {(services.length > 0 ? services : FALLBACK_SERVICES).map((service, i) => (
                      <li key={i}>
                        <Link
                          href={service.slug ? `/digital-services/${service.slug}` : "/digital-services"}
                          className="text-gray-300 text-sm capitalize hover:text-white transition"
                        >
                          {(service.navbarLabel != null && String(service.navbarLabel).trim() !== "") ? String(service.navbarLabel).trim() : (service.title || "")}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="min-h-[180px]">
                  <h3 className="font-bold text-sm mb-4 uppercase">
                    Other Useful Links
                  </h3>
                  <ul className="space-y-2 min-h-[120px]">
                    {(otherLinks.length > 0 ? otherLinks : FALLBACK_OTHER_LINKS).map((link, index) => {
                      const href = getOtherLinkHref(link.slug);
                      const label = getOtherLinkLabel(link);
                      return (
                        <li key={index}>
                          {isExternalHref(href) ? (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-300 text-sm hover:text-white transition">{label}</a>
                          ) : (
                            <Link href={href} className="text-gray-300 text-sm hover:text-white transition">{label}</Link>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Copyright (center) and contact (right) */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <p className="text-gray-300 text-sm flex-1 text-start order-2 sm:order-1" suppressHydrationWarning>
            {footerData?.copyright || "©Copyright. All rights reserved"}
            {" "}{new Date().getFullYear()}
          </p>

          <p className="text-gray-300 text-sm inline-flex flex-wrap items-center justify-center sm:justify-end gap-x-1 shrink-0 order-1 sm:order-2">
            {footerData?.phone && <span>{footerData.phone}</span>}
            {footerData?.phone && footerData?.emails?.length > 0 && <span> | </span>}
            {footerData?.emails?.length > 0 &&
              footerData.emails.map((email, i) => (
                <span key={i}>
                  {i > 0 && " | "}
                  <a
                    href={`mailto:${email.trim()}`}
                    className="hover:text-white transition underline"
                  >
                    {email.trim()}
                  </a>
                </span>
              ))}
            {!footerData?.phone && !footerData?.emails?.length && (
              <>
                <span>+44 333 344 8047</span>
                <span> | </span>
                <a
                  href="mailto:hello@inflix.co.uk"
                  className="hover:text-white transition underline"
                >
                  hello@inflix.co.uk
                </a>
                <span> | </span>
                <a
                  href="mailto:support@inflix.co.uk"
                  className="hover:text-white transition underline"
                >
                  support@inflix.co.uk
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
