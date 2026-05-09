import { getSeoMetaForPage } from "@/utils/seoApi";

export async function generateMetadata() {
  const base = await getSeoMetaForPage("login");
  return {
    ...base,
    robots: { index: false, follow: true },
  };
}

export default function LoginLayout({ children }) {
  return children;
}
