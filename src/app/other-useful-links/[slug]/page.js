import { notFound } from "next/navigation";
import { getFooterUncached } from "@/layout/Footer/services/footerService";
import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";
import OtherUsefulLinkDetail from "../components/OtherUsefulLinkDetail";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const canonical = `/other-useful-links/${slug}`;
  try {
    const response = await getFooterUncached();
    const footerData = response?.data?.[0];
    const link = footerData?.otherLinks?.find((item) => item.slug === slug);
    if (link) {
      const title = `${link.title} - INFLIX`;
      const description = link.description?.slice(0, 160) || "Explore our services.";
      const og = buildOpenGraphMetadata({ title, description, canonicalPath: canonical });
      return {
        title,
        description,
        alternates: { canonical },
        ...og,
      };
    }
  } catch (_) {}
  const fallback = await getSeoMetaForPage("content-not-found");
  const og = buildOpenGraphMetadata({
    title: fallback.title,
    description: fallback.description,
    canonicalPath: canonical,
  });
  return { ...fallback, alternates: { canonical }, ...og };
}

export default async function OtherUsefulLinkPage({ params }) {
  const { slug } = await params;
  let link = null;

  try {
    const response = await getFooterUncached();
    if (response?.data?.length > 0) {
      const footerData = response.data[0];
      link = footerData.otherLinks?.find((item) => item.slug === slug) ?? null;
    }
  } catch (err) {
    console.error("Error fetching footer for other-useful-links:", err);
  }

  if (!link) {
    notFound();
  }

  return <OtherUsefulLinkDetail slug={slug} link={link} />;
}
