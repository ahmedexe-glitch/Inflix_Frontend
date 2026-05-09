
import { cache } from "react";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/** Revalidate cached case study (and service list) data after this many seconds. */
const SERVICE_REVALIDATE_SECONDS = 2;

export const DEFAULT_SECTION_HEADER = {
  sectionSubtitle: "HOW WE CAN HELP",
  sectionTitle: "Our Amazing Services",
  sectionDescription:
    "Inflix offers incredible IT services, propelling businesses forward with cutting-edge solutions, seamless efficiency, and unparalleled support for success.",
  sectionButton1Text: "Contact Us",
  sectionButton1Url: "/contact-us",
  sectionButton2Text: "Explore More",
  sectionButton2Url: "",
};


export const getServicesNavLinks = cache(async () => {
  try {
    const response = await fetch(`${BASE_URL}/services/nav-links`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch services nav links");
    }
    const json = await response.json();
    const list = json?.data ?? [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    console.error("Error fetching services nav links:", error);
    return [];
  }
});

/**
 * Fetch single service by slug – for layout JSON-LD on service pages.
 */
export const getServiceBySlug = cache(async (slug) => {
  if (!slug || typeof slug !== "string") return null;
  const trimmed = String(slug).trim();
  if (!trimmed) return null;
  try {
    const response = await fetch(
      `${BASE_URL}/services/by-slug/${encodeURIComponent(trimmed)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        next: { revalidate: 2 },
      }
    );
    if (!response.ok) return null;
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching service by slug:", error);
    return null;
  }
});

/**
 * Lean list for grids (home Our Services, digital-services page). Small payload; use instead of getServices() for public pages.
 */
export const getServicesList = cache(async () => {
  try {
    const response = await fetch(`${BASE_URL}/services/list`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch services list");
    }
    const json = await response.json();
    const services = json?.data ?? [];
    return Array.isArray(services) ? services : [];
  } catch (error) {
    console.error("Error fetching services list:", error);
    return [];
  }
});

/**
 * Fetches all services (full payload). Use only when full data is needed (e.g. admin). For public grids use getServicesList(); for single service use getServiceBySlug(slug).
 */
export const getServices = cache(async () => {
  try {
    const response = await fetch(`${BASE_URL}/services`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error("Failed to fetch services");
    }
    const json = await response.json();
    const services = json?.data ?? [];
    return Array.isArray(services) ? services : [];
  } catch (error) {
    console.error("Error fetching services:", error);
    throw error;
  }
});

/** Cached per request and by Next.js; used for case study content and JSON-LD. */
export const getCaseStudyBySlugs = cache(async (serviceSlug, caseSlug) => {
  if (!serviceSlug || !caseSlug) return null;
  try {
    const response = await fetch(
      `${BASE_URL}/services/slug/${encodeURIComponent(serviceSlug)}/case-studies/${encodeURIComponent(caseSlug)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        next: { revalidate: SERVICE_REVALIDATE_SECONDS },
      }
    );
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error("Failed to fetch case study");
    }
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching case study:", error);
    throw error;
  }
});

export const getServiceById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/services/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Failed to fetch service");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching service by ID:", error);
    throw error;
  }
};

export const getServicesSectionConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/services/section-config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) throw new Error("Failed to fetch section config");
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching section config:", error);
    throw error;
  }
};

export const getDigitalServicesPageConfig = async () => {
  try {
    const response = await fetch(`${BASE_URL}/services/digital-services-page`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 2 },
    });
    if (!response.ok) return null;
    const json = await response.json();
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching digital services page config:", error);
    return null;
  }
};
