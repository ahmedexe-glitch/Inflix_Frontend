import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Blog list content is rendered in the root layout when pathname is "/blog"
 * so it is in the first HTML chunk (no loading, works without JavaScript).
 */
export async function generateMetadata() {
  const base = await getSeoMetaForPage("blog");
  const canonical = "/blog";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  return { ...base, alternates: { canonical }, ...og };
}

export default function BlogPage() {
  return null;
}
