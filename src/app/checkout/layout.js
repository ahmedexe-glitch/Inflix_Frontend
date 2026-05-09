import { getSeoMetaForPage } from "@/utils/seoApi";

export async function generateMetadata() {
  return await getSeoMetaForPage("checkout");
}

export default function CheckoutLayout({ children }) {
  return children;
}
