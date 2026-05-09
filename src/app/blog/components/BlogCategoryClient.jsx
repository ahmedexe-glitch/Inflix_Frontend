import Link from "next/link";
import BlogCard from "./BlogCard";

export default function BlogCategoryClient({
  categoryName = "",
  initialBlogs = [],
}) {
  const blogs = Array.isArray(initialBlogs) ? initialBlogs : [];

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="mb-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-inflix-brand"
        >
          ← All Blogs
        </Link>
      </div>

      <div className="text-center mb-16">
        <h1
          className="text-5xl md:text-6xl font-bold mb-4 text-inflix-primary"
        >
          {categoryName ? `Blogs in ${categoryName}` : "All Blogs"}
        </h1>
        <p className="text-lg text-inflix-muted">
          {categoryName
            ? `${blogs.length} post${blogs.length === 1 ? "" : "s"} in this category`
            : "Insights, tips, and stories from our team"}
        </p>
      </div>

      {blogs.length === 0 ? (
        <div className="text-center py-12 text-inflix-muted">
          No blogs in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} href={`/${blog.slug}`} />
          ))}
        </div>
      )}
    </section>
  );
}
