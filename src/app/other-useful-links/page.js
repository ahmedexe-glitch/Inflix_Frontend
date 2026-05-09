import { getFooter } from "@/layout/Footer/services/footerService";
import { getSeoMetaForPage, buildOpenGraphMetadata } from "@/utils/seoApi";
import OtherUsefulLinksList from "./components/OtherUsefulLinksList";

export async function generateMetadata() {
  const base = await getSeoMetaForPage("other-useful-links");
  const canonical = "/other-useful-links";
  const og = buildOpenGraphMetadata({
    title: base.title,
    description: base.description,
    canonicalPath: canonical,
  });
  return { ...base, alternates: { canonical }, ...og };
}

export default async function OtherUsefulLinksMainPage() {
  let otherLinks = null;
  try {
    const response = await getFooter();
    if (response?.data?.length > 0) {
      otherLinks = response.data[0].otherLinks ?? null;
    }
  } catch (err) {
    console.error("Error fetching footer for other-useful-links list:", err);
  }

  return <OtherUsefulLinksList otherLinks={otherLinks} />;
}
