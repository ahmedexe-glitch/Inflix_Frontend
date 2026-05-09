import BlogCard from "./BlogCard";

export default function BlogListClient({ initialBlogs = [] }) {
  const blogs = Array.isArray(initialBlogs) ? initialBlogs : [];

  return (
    <section className="max-w-7xl mx-auto px-6 py-24 text-center space-y-16">
      <header>
        <h1 className="text-5xl md:text-6xl font-bold mb-4 text-inflix-primary">Blog</h1>
        <p className="text-lg text-inflix-muted">Insights, tips, and stories from our team</p>
      </header>

      {blogs.length === 0 ? (
        <p className="py-12 text-inflix-muted">No blogs available yet</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
          {blogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} href={`/${blog.slug}`} />
          ))}
        </div>
      )}
    </section>
  );
}
