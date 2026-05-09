import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";


export async function generateMetadata() {
  const base = await getSeoMetaForPage("about");
  const canonical = "/about";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  return { ...base, alternates: { canonical }, ...og };
}

export default function AboutPage() {
  return null;
}
