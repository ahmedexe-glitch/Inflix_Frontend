/**
 * Server component that fetches JSON-LD config from SEO API and renders
 * Organization + WebSite structured data in the page head.
 */
import { getSeoMeta } from "@/utils/seoApi";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://inflix-website-lvz1.vercel.app";

export default async function JsonLdScript() {
  try {
    const res = await getSeoMeta();
    const jl = res?.success && res?.data?.jsonLd && typeof res.data.jsonLd === "object"
      ? res.data.jsonLd
      : null;

    if (!jl) return null;

    const scripts = [];

    const org = jl.business ?? jl.organization;
    if (org?.name) {
      const orgNode = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: org.name || "Inflix",
        url: org.url || SITE_URL,
        logo: org.logo || undefined,
        sameAs: Array.isArray(org.sameAs)
          ? org.sameAs.filter((u) => u && String(u).trim().startsWith("http"))
          : undefined,
      };
      if (!orgNode.logo) delete orgNode.logo;
      if (!orgNode.sameAs?.length) delete orgNode.sameAs;
      scripts.push(orgNode);
    }

    const site = jl.website;
    if (site?.url) {
      const siteNode = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: site.name || "Inflix",
        url: site.url || SITE_URL,
        description: site.description || undefined,
        inLanguage: site.language || undefined,
        image: site.defaultImage || undefined,
      };
      if (!siteNode.description) delete siteNode.description;
      if (!siteNode.inLanguage) delete siteNode.inLanguage;
      if (!siteNode.image) delete siteNode.image;
      scripts.push(siteNode);
    }

    if (scripts.length === 0) return null;

    return (
      <>
        {scripts.map((data, i) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
          />
        ))}
      </>
    );
  } catch (e) {
    console.error("JsonLdScript fetch failed:", e);
    return null;
  }
}
