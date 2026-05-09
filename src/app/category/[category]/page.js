import { buildOpenGraphMetadata } from "@/utils/seoApi";

/**
 * Blog category content is rendered in the root layout when pathname is /category/[category]
 * so it is in the first HTML chunk (no loading, works without JavaScript).
 */
export async function generateMetadata({ params }) {
  const { category } = await params;
  const decoded = category ? decodeURIComponent(category) : "";
  const categoryName = decoded.trim();
  const slugLower = categoryName ? encodeURIComponent(categoryName.toLowerCase()) : "";
  const canonicalPath = slugLower ? `/category/${slugLower}` : "/category";
  const title = categoryName ? `Blogs in ${categoryName} - INFLIX` : "Blog Category - INFLIX";
  const description = categoryName
    ? `Read our posts in ${categoryName}.`
    : "Insights and stories from our team.";
  const og = buildOpenGraphMetadata({ title, description, canonicalPath });
  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    ...og,
  };
}

export default function BlogCategoryPage() {
  return null;
}
