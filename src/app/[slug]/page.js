import { notFound } from "next/navigation";
import { getBlogBySlug } from "@/app/blog/services/blogService";
import { getFooter } from "@/layout/Footer/services/footerService";
import { getSeoMetaForPage, getSeoMetaForDynamicPage, buildOpenGraphMetadata } from "@/utils/seoApi";
import { isSlugFound } from "@/app/routeContent";

/**
 * Blog post and footer-link content is rendered in the root layout when pathname
 * is a single-segment slug, so it (including comments) is in the first HTML chunk.
 */
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const canonicalPath = `/${slug}`;
  try {
    const [override, blogData] = await Promise.all([
      getSeoMetaForDynamicPage("blog", slug),
      getBlogBySlug(slug),
    ]);
    if (blogData) {
      const entityTitle = `${blogData.title || "Blog"} - INFLIX`;
      const entityDesc = blogData.description?.slice(0, 160) || "Read more on our blog.";
      const title = override?.title || entityTitle;
      const description = override?.description || entityDesc;
      const og = buildOpenGraphMetadata({
        title,
        description,
        canonicalPath,
        imageUrl: blogData?.image ?? null,
      });
      if (override && (override.title || override.description)) {
        return {
          title,
          description,
          alternates: { canonical: canonicalPath },
          ...og,
        };
      }
      return {
        title: entityTitle,
        description: entityDesc,
        alternates: { canonical: canonicalPath },
        ...og,
      };
    }
    const response = await getFooter();
    const footerData = response?.data?.[0];
    const link = footerData?.otherLinks?.find((item) => item.slug === slug);
    if (link) {
      const title = `${link.title} - INFLIX`;
      const description = link.description?.slice(0, 160) || "Explore our services.";
      const og = buildOpenGraphMetadata({ title, description, canonicalPath });
      return {
        title,
        description,
        alternates: { canonical: canonicalPath },
        ...og,
      };
    }
  } catch (_) {}
  const fallback = await getSeoMetaForPage("content-not-found");
  const og = buildOpenGraphMetadata({
    title: fallback.title,
    description: fallback.description,
    canonicalPath,
  });
  return { ...fallback, alternates: { canonical: canonicalPath }, ...og };
}

export default async function DynamicSlugPage({ params }) {
  const { slug } = await params;
  if (!(await isSlugFound(slug))) notFound();
  return null;
}
