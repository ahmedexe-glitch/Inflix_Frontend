import { getSeoMetaForPage } from "@/utils/seoApi";

export async function generateMetadata() {
  return await getSeoMetaForPage("contact");
}

export default function ContactUsLayout({ children }) {
  return children;
}
