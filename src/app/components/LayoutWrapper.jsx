"use client";

// Do not import admin-only components or icons here; import them only under app/admin/ (keeps admin out of main bundle).
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { CartProvider } from "@/context/CartContext";
import Navbar from "./Navbar/Navbar";
import Footer from "@/layout/Footer/Footer";
import Breadcrumb from "./Breadcrumb";
import LoadingSpinner from "@/ui/LoadingSpinner";

const REFRESH_DEBOUNCE_MS = 50;

/**
 * Circular loading overlay during client-side navigation only.
 * Content (children) stays in DOM – no Suspense, no hiding from crawlers.
 */
function NavLoadingOverlay({ visible }) {
  if (!visible) return null;
  return (
    <div
      className="fixed inset-0 z-9999 flex items-center justify-center bg-white/80 backdrop-blur-[2px]"
      aria-hidden="true"
      role="presentation"
    >
      <LoadingSpinner text="Loading..." />
    </div>
  );
}

export default function LayoutWrapper({
  children,
  serverPathname = "",
  navbarConfig,
  footerData,
  navbarServicesList = [],
  footerServices = [],
  footerLinkSections = null,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = pathname?.startsWith("/admin");
  const refreshTimeoutRef = useRef(null);
  const lastRefreshedPathRef = useRef(serverPathname);

  useEffect(() => {
    if (pathname === serverPathname) lastRefreshedPathRef.current = serverPathname;
  }, [pathname, serverPathname]);

  // On client nav: scroll to top (e.g. footer link) then refresh so layout re-runs with new pathname.
  useEffect(() => {
    if (pathname == null || serverPathname == null) return;
    if (pathname === serverPathname) return;
    if (pathname === lastRefreshedPathRef.current) return;

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    refreshTimeoutRef.current = setTimeout(() => {
      lastRefreshedPathRef.current = pathname;
      router.refresh();
      refreshTimeoutRef.current = null;
    }, REFRESH_DEBOUNCE_MS);

    return () => {
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    };
  }, [pathname, serverPathname, router]);

  const isNavigating = pathname !== serverPathname;

  return (
    <CartProvider>
      {!isAdmin && <NavLoadingOverlay visible={isNavigating} />}
      {!isAdmin && (
        <Navbar
          initialConfig={navbarConfig}
          initialServices={navbarServicesList}
        />
      )}
      {!isAdmin && <Breadcrumb />}
      <main id="main-content">{children}</main>
      {!isAdmin && (
        <Footer
          initialFooterData={footerData}
          initialServices={footerServices}
          serverRenderedLinkSections={footerLinkSections}
        />
      )}
    </CartProvider>
  );
}
