import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Shop content is rendered in the root layout when pathname is "/shop"
 * so it is in the first HTML chunk (no loading, works without JavaScript).
 */
export async function generateMetadata({ searchParams }) {
  const params = typeof searchParams?.then === "function" ? await searchParams : searchParams ?? {};
  const page = Math.max(1, parseInt(params?.page, 10) || 1);
  const base = await getSeoMetaForPage("shop");
  const canonical = "/shop";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  const metadata = {
    ...base,
    alternates: { canonical },
    ...og,
  };

  if (page > 1) {
    metadata.robots = { index: false, follow: true };
  }

  return metadata;
}

export default function ShopPage() {
  return null;
}
