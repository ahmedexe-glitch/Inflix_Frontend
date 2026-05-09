import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Digital Services content is rendered in the root layout when pathname is "/digital-services"
 * so it is in the first HTML chunk (no loading, works without JavaScript).
 */
export async function generateMetadata() {
  const base = await getSeoMetaForPage("digital-services");
  const canonical = "/digital-services";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  return { ...base, alternates: { canonical }, ...og };
}

export default function DigitalServicesPage() {
  return null;
}
