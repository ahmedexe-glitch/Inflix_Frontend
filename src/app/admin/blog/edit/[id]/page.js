import BlogEditorPageClient from "../../components/BlogEditorPageClient";

export default async function EditBlogPage({ params }) {
  const resolvedParams = typeof params?.then === "function" ? await params : params;
  return <BlogEditorPageClient mode="edit" blogId={resolvedParams?.id ?? null} />;
}
