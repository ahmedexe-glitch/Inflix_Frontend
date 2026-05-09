"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getBreadcrumbs } from "@/utils/breadcrumbs";

const Breadcrumb = () => {
  const pathname = usePathname();
  const breadcrumbs = getBreadcrumbs(pathname);

  // Don't show breadcrumb on home page
  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="bg-[#FAFAFA] py-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto flex justify-end">
        <ol className="flex flex-wrap items-center gap-1">
          {breadcrumbs.map((breadcrumb, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return (
              <li
                key={`${breadcrumb.label}-${index}`}
                className="flex bg-[#FAFAFA] items-center gap-1"
              >
                {index > 0 && (
                  <span className="text-gray-500 mx-0.5 text-lg font-bold" aria-hidden>
                    /
                  </span>
                )}
                {isLast ? (
                  <span className="text-gray-600 font-bold text-sm">
                    {breadcrumb.label}
                  </span>
                ) : (
                  <Link
                    href={breadcrumb.href}
                    className="text-blue-600 hover:text-blue-800 hover:underline text-sm font-bold transition-colors"
                  >
                    {breadcrumb.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
};

export default Breadcrumb;
