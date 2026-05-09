import { getSeoMetaForPage } from "@/utils/seoApi";

export async function generateMetadata() {
  return await getSeoMetaForPage("cart");
}

export default function CartLayout({ children }) {
  return children;
}
