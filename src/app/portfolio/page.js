import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Portfolio content is rendered in the root layout when pathname is "/portfolio"
 * so it is in the first HTML chunk (no loading, works without JavaScript).
 */
export async function generateMetadata() {
  const base = await getSeoMetaForPage("portfolio");
  const canonical = "/portfolio";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  return { ...base, alternates: { canonical }, ...og };
}

export default function PortfolioPage() {
  return null;
}
