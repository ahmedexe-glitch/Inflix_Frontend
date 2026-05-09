import React from "react";
import Link from "next/link";
import { getOtherLinkHref, getOtherLinkLabel, isExternalHref } from "./otherLinkUtils";

const FALLBACK_SERVICES = [{ title: "Digital Services", slug: "" }];
const FALLBACK_OTHER_LINKS = [
  { title: "Home", slug: "" },
  { title: "About Us", slug: "about" },
  { title: "Contact Us", slug: "contact-us" },
  { title: "Our Services", slug: "digital-services" },
  { title: "Blog", slug: "blog" },
  { title: "Portfolio", slug: "portfolio" },
];

/**
 * Server-rendered footer link sections: Terms & Privacy (when present), Our Services, Other Useful Links.
 */
export default function FooterLinkSections({
  services = [],
  otherLinks = [],
  showTermsAndConditions = false,
  showPrivacyPolicy = false,
}) {
  const servicesList = Array.isArray(services) && services.length > 0
    ? services.slice(0, 4)
    : FALLBACK_SERVICES;
  const linksList = Array.isArray(otherLinks) && otherLinks.length > 0
    ? otherLinks.slice(0, 8)
    : FALLBACK_OTHER_LINKS;
  const showTermsAndPrivacy = showTermsAndConditions || showPrivacyPolicy;

  return (
    <>
      {showTermsAndPrivacy && (
        <div>
          <h3 className="font-bold text-sm mb-4 uppercase">Terms & Privacy</h3>
          <ul className="space-y-2">
            {showTermsAndConditions && (
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="text-gray-300 text-sm hover:text-white transition"
                >
                  Terms and Conditions
                </Link>
              </li>
            )}
            {showPrivacyPolicy && (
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
          {servicesList.map((service, i) => (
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
        <h3 className="font-bold text-sm mb-4 uppercase">Other Useful Links</h3>
        <ul className="space-y-2 min-h-[120px]">
          {linksList.map((link, index) => {
            const href = getOtherLinkHref(link.slug);
            const label = getOtherLinkLabel(link);
            return (
              <li key={index}>
                {isExternalHref(href) ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    {label}
                  </a>
                ) : (
                  <Link
                    href={href}
                    className="text-gray-300 text-sm hover:text-white transition"
                  >
                    {label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
