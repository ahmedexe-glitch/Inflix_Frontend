import { buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Contact content is rendered by the root layout via getRouteContent("/contact-us")
 * so it is in the first HTML chunk (SSR, no loading state for crawlers).
 */
const canonical = "/contact-us";
const { openGraph, twitter } = buildOpenGraphMetadata({
  title: "Contact Us - INFLIX",
  description: "Get in touch with Inflix.",
  canonicalPath: canonical,
});
export const metadata = {
  title: "Contact Us - INFLIX",
  description: "Get in touch with Inflix.",
  alternates: { canonical },
  openGraph,
  twitter,
};

export default function ContactPage() {
  return null;
}
