"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiShoppingCart, FiMail, FiMenu, FiX } from "react-icons/fi";
import { useState, useEffect, useRef } from "react";
import { getServicesNavLinks } from "@/layout/OurServices/services/ourServicesService";
import { getNavbarConfig } from "./services/navbarService";
import {
  FiHome,
  FiInfo,
  FiGrid,
  FiBriefcase,
  FiBookOpen,
  FiLogIn,
} from "react-icons/fi";

const DEFAULT_LOGO =
  "https://inflix.co.uk/wp-content/uploads/2024/05/cropped-logooooooooooooo-01-1.png";
const DEFAULT_ALT = "Inflix - IT solutions, website development and digital services";

const ICON_MAP = {
  Home: FiHome,
  "About Us": FiInfo,
  Services: FiGrid,
  "Our Products": FiShoppingCart,
  Portfolio: FiBriefcase,
  Blog: FiBookOpen,
  Contact: FiMail,
  Login: FiLogIn,
};
const getIcon = (label) => ICON_MAP[label] || FiGrid;

const DRAWER_DURATION_MS = 300;

function Navbar({ initialConfig, initialServices }) {
  const pathname = usePathname();
  const [config, setConfig] = useState(initialConfig ?? null);
  const [configLoading, setConfigLoading] = useState(initialConfig === undefined);
  const [dropdownOpenIndex, setDropdownOpenIndex] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [servicesList, setServicesList] = useState(Array.isArray(initialServices) ? initialServices : []);
  const [servicesLoading, setServicesLoading] = useState(initialServices === undefined);
  const dropdownRef = useRef(null);

  // Slide-in: after open, trigger translate so CSS transition runs
  useEffect(() => {
    if (mobileOpen && !drawerClosing) {
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setDrawerVisible(true)));
      return () => cancelAnimationFrame(id);
    }
    if (!mobileOpen) setDrawerVisible(false);
  }, [mobileOpen, drawerClosing]);

  // Exit: after closing animation, unmount drawer
  useEffect(() => {
    if (!drawerClosing) return;
    const t = setTimeout(() => {
      setMobileOpen(false);
      setDrawerClosing(false);
    }, DRAWER_DURATION_MS);
    return () => clearTimeout(t);
  }, [drawerClosing]);

  const closeDrawer = () => setDrawerClosing(true);

  useEffect(() => {
    if (initialConfig !== undefined) {
      setConfig(initialConfig ?? null);
      setConfigLoading(false);
      return;
    }
    const load = async () => {
      try {
        setConfigLoading(true);
        const data = await getNavbarConfig();
        setConfig(data);
      } catch (err) {
        console.error("Failed to load navbar config:", err);
      } finally {
        setConfigLoading(false);
      }
    };
    load();
  }, [initialConfig]);

  useEffect(() => {
    if (initialServices !== undefined) {
      setServicesList(Array.isArray(initialServices) ? initialServices : []);
      setServicesLoading(false);
      return;
    }
    const fetchServices = async () => {
      try {
        setServicesLoading(true);
        const data = await getServicesNavLinks();
        setServicesList(data.map((s) => ({ label: s.title, slug: s.slug })));
      } catch (err) {
        console.error("Failed to load services:", err);
        setServicesList([]);
      } finally {
        setServicesLoading(false);
      }
    };
    fetchServices();
  }, [initialServices]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpenIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "auto";
  }, [mobileOpen]);

  const links = config?.links?.length
    ? [...config.links].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [
        { label: "Home", href: "/", isDropdown: false, openInNewTab: false },
        { label: "About Us", href: "/about", isDropdown: false, openInNewTab: false },
        { label: "Services", href: "/digital-services", isDropdown: true, openInNewTab: false },
        { label: "Our Products", href: "/shop", isDropdown: false, openInNewTab: false },
        { label: "Portfolio", href: "/portfolio", isDropdown: false, openInNewTab: false },
        { label: "Blog", href: "/blog", isDropdown: false, openInNewTab: false },
        { label: "Contact", href: "/contact-us", isDropdown: false, openInNewTab: false },
      ];

  const buttons = config?.buttons?.length
    ? [...config.buttons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [{ label: "Login", href: "/login", variant: "primary", openInNewTab: false }];

  const logoUrl = config?.logoImage || DEFAULT_LOGO;
  const logoAlt = config?.logoAlt || DEFAULT_ALT;
  const logoHref = config?.logoHref ?? "/";
  const tagline = config?.mobileDrawerTagline ?? "Dominate the Digital Arena";
  const drawerEmail = config?.mobileDrawerEmail ?? "hello@inflix.co.uk";

  const isActiveLink = (href) => {
    if (!href || href === "#") return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const linkEl = (link, isMobile = false) => {
    const href = link.href || "#";
    const target = link.openInNewTab ? "_blank" : undefined;
    const rel = link.openInNewTab ? "noopener noreferrer" : undefined;
    const Icon = getIcon(link.label);
    const isActive = isActiveLink(href);
    if (isMobile) {
      return (
        <Link
          href={href}
          target={target}
          rel={rel}
          onClick={closeDrawer}
          className="group relative flex items-center gap-4 px-6 py-4 mx-3 rounded-xl transition-all hover:bg-blue-50"
          aria-current={isActive ? "page" : undefined}
        >
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 bg-blue-600 rounded-full group-hover:h-8 transition-all" />
          <Icon className="text-lg text-blue-600" />
          <span className="text-sm font-semibold">{link.label}</span>
        </Link>
      );
    }
    return (
      <Link
        href={href}
        target={target}
        rel={rel}
        className="hover:text-blue-600 transition-colors"
        aria-current={isActive ? "page" : undefined}
      >
        {link.label}
      </Link>
    );
  };

  // For a dropdown link: Services link = services from API first, then custom subLinks at last. Other dropdowns = custom subLinks only.
  const getDropdownItems = (link) => {
    const isServicesLink = link.href && String(link.href).includes("digital-services");
    const servicesItems = isServicesLink && servicesList.length > 0
      ? servicesList.map((s) => ({ label: s.label, href: `/digital-services/${s.slug}` }))
      : [];
    const customItems = (link.subLinks || []).map((s) => ({ label: s.label, href: s.href || "#" }));
    if (isServicesLink) {
      return [...servicesItems, ...customItems];
    }
    return customItems.length > 0 ? customItems : [];
  };

  return (
    <nav className="w-full h-12 md:h-16 px-4 md:px-8 flex items-center relative z-50 bg-inflix-light text-inflix-primary">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        {/* Logo: fixed-width slot so links don't shift when config/logo loads */}
        <div className="shrink-0 w-[150px] flex items-center justify-start">
          {configLoading && config == null ? (
            <div className="w-[130px] h-8 bg-gray-200/50 rounded animate-pulse" aria-hidden />
          ) : (
            <Link href={logoHref} className="block">
              <Image
                src={logoUrl}
                alt={logoAlt}
                width={150}
                height={50}
                priority={false}
                className="h-24 md:h-28 w-auto object-contain object-left"
                unoptimized={logoUrl.startsWith("http") && !logoUrl.includes("res.cloudinary.com")}
              />
            </Link>
          )}
        </div>

        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center sm:gap-2 lg:gap-8 md:text-sm text-sm font-semibold">
          {links.map((link, i) => {
            if (link.isDropdown) {
              const items = getDropdownItems(link);
              const isServicesLink = link.href && String(link.href).includes("digital-services");
              const showDropdown = dropdownOpenIndex === i;
              return (
                <li
                  key={i}
                  className="relative"
                  ref={showDropdown ? dropdownRef : null}
                  onMouseEnter={() => setDropdownOpenIndex(i)}
                  onMouseLeave={() => setDropdownOpenIndex(null)}
                >
                  <Link
                    href={link.href || "#"}
                    className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                    aria-haspopup="menu"
                    aria-expanded={showDropdown}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                  >
                    {link.label} ▾
                  </Link>
                  {showDropdown && (
                    <>
                      {/* Invisible bridge so hover doesn't leave when moving from button to dropdown (mt-3 gap) */}
                      <div className="absolute top-full left-0 w-64 h-3" aria-hidden />
                      <ul
                        role="menu"
                        className="nav-dropdown absolute top-full left-0 w-64 mt-3 bg-white shadow-xl border rounded-lg overflow-hidden"
                      >
                        {isServicesLink && servicesLoading && items.length === 0 ? (
                          <li role="none" className="px-4 py-3 text-center text-gray-500 text-sm">Loading...</li>
                        ) : items.length === 0 ? (
                          <li role="none" className="px-4 py-3 text-center text-gray-500 text-sm">No items</li>
                        ) : (
                          items.map((item, j) => (
                            <li key={j} role="none">
                              <Link
                                href={item.href}
                                role="menuitem"
                                className="block px-4 py-2 text-gray-700 capitalize hover:bg-blue-50 hover:text-blue-700 transition"
                                onClick={() => setDropdownOpenIndex(null)}
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))
                        )}
                      </ul>
                    </>
                    )}
                </li>
              );
            }
            return (
              <li key={i}>
                {linkEl(link, false)}
              </li>
            );
          })}
          {buttons.map((btn, i) => (
            <li key={`btn-${i}`}>
              <Link
                href={btn.href || "#"}
                target={btn.openInNewTab ? "_blank" : undefined}
                rel={btn.openInNewTab ? "noopener noreferrer" : undefined}
                className="inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-md inflix-btn-primary hover:opacity-90 transition-opacity"
                aria-current={isActiveLink(btn.href) ? "page" : undefined}
              >
                {btn.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="md:hidden text-2xl"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <FiMenu aria-hidden />
        </button>
      </div>

      {/* Mobile Drawer - CSS transitions only (no framer-motion on critical path) */}
      {(mobileOpen || drawerClosing) && (
        <>
          <div
            role="presentation"
            className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${drawerClosing ? "opacity-0" : "opacity-100"}`}
            onClick={closeDrawer}
            aria-hidden
          />
          <div
            className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-white z-50 shadow-2xl md:hidden flex flex-col transition-transform duration-300 ease-out ${drawerClosing || !drawerVisible ? "translate-x-full" : "translate-x-0"}`}
          >
            <div className="relative px-6 pt-6 pb-4">
              <p className="text-xs text-gray-500 mt-1">{tagline}</p>
              <button
                type="button"
                className="absolute top-6 right-6 text-2xl"
                onClick={closeDrawer}
                aria-label="Close menu"
              >
                <FiX />
              </button>
            </div>
            <ul className="flex-1 flex flex-col py-6 overflow-y-auto">
              {links.map((item, idx) => (
                <li key={idx}>
                  {linkEl({ ...item }, true)}
                </li>
              ))}
              {buttons.map((btn, idx) => (
                <li key={`mb-${idx}`}>
                  <Link
                    href={btn.href || "#"}
                    target={btn.openInNewTab ? "_blank" : undefined}
                    rel={btn.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={closeDrawer}
                    className="group relative flex items-center gap-4 px-6 py-4 mx-3 rounded-xl transition-all hover:bg-blue-50"
                  >
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 bg-blue-600 rounded-full group-hover:h-8 transition-all" />
                    {(() => {
                      const BtnIcon = getIcon(btn.label);
                      return <BtnIcon className="text-lg text-blue-600" />;
                    })()}
                    <span className="text-sm font-semibold">{btn.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="h-px bg-gradient-to-r from-transparent via-blue-900 to-transparent mx-6" />
            <div className="p-6">
              <a
                href={`mailto:${drawerEmail}`}
                className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-blue-600"
              >
                <FiMail />
                {drawerEmail}
              </a>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}

export default Navbar;
