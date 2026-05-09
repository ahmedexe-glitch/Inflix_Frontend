import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/layout/OurServices/services/ourServicesService";
import { getSeoMetaForPage, getSeoMetaForDynamicPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Service detail content is rendered in the root layout when pathname is /digital-services/[slug]
 * so it is in the first HTML chunk (crawlable, works without JavaScript).
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const canonical = `/digital-services/${slug}`;
  // Fetch service first so we always show correct title when the service exists.
  // SEO override is optional; if getSeoMetaForDynamicPage fails we still use service meta.
  const service = slug ? await getServiceBySlug(slug) : null;
  let override = null;
  try {
    override = await getSeoMetaForDynamicPage("service", slug);
  } catch (_) {
    // Ignore: use service-based meta when available
  }
  const entityTitle = service ? `${service.title || "Service"} - INFLIX` : "";
  const entityDesc = service
    ? (service.tagline || service.fullDescription?.slice(0, 160) || "Digital services.")
    : "Digital services.";
  const title = override?.title || entityTitle || "Service - INFLIX";
  const description = override?.description || entityDesc;
  const imageUrl = service?.image ?? service?.thumbnail ?? null;
  const og = buildOpenGraphMetadata({ title, description, canonicalPath: canonical, imageUrl });

  if (service) {
    return {
      title: override?.title || entityTitle,
      description: override?.description || entityDesc,
      alternates: { canonical },
      ...og,
    };
  }
  const fallback = await getSeoMetaForPage("service-not-found");
  const fallbackOg = buildOpenGraphMetadata({
    title: fallback.title,
    description: fallback.description,
    canonicalPath: canonical,
  });
  return { ...fallback, alternates: { canonical }, ...fallbackOg };
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const service = slug ? await getServiceBySlug(slug) : null;
  if (!service) notFound();
  return null;
}
