import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Shop pagination pages: /shop/page/2, /shop/page/3, etc.
 * Content is rendered in the root layout when pathname matches /shop or /shop/page/:page.
 */
export async function generateMetadata({ params }) {
  const resolved = typeof params?.then === "function" ? await params : params ?? {};
  const page = Math.max(1, parseInt(resolved?.page, 10) || 1);
  const base = await getSeoMetaForPage("shop");
  const canonical = "/shop";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  const metadata = { ...base, ...og };

  if (page > 1) {
    metadata.robots = { index: false, follow: false };
    metadata.alternates = { canonical };
  }

  return metadata;
}

export default function ShopPageNumberPage() {
  return null;
}
