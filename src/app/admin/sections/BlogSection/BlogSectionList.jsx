"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import colors from "@/config/colorConfig";
import { getBlogs, deleteBlog } from "./services/blogSectionService";
import { getSeoMeta, updateSeoMeta } from "../SeoSection/services/seoSectionService";
import { FaPencilAlt } from "react-icons/fa";
import { IoTrashBin } from "react-icons/io5";

export default function BlogSectionList() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("content");
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const [seoMeta, setSeoMeta] = useState({ title: "", description: "" });
  const [seoLoading, setSeoLoading] = useState(false);
  const [seoMessage, setSeoMessage] = useState(null);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const data = await getBlogs();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching blogs:", err);
      setError("Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    if (activeTab !== "seo") return;
    const loadSeo = async () => {
      try {
        const res = await getSeoMeta();
        if (res?.success && res?.data) {
          const stored = res.data.pageMeta?.blog;
          setSeoMeta({ title: stored?.title ?? "", description: stored?.description ?? "" });
        }
      } catch (err) {
        console.error("Failed to load blog SEO meta:", err);
      }
    };
    loadSeo();
  }, [activeTab]);

  const saveSeoMeta = async () => {
    setSeoLoading(true);
    setSeoMessage(null);
    try {
      const res = await getSeoMeta();
      const existing = res?.success && res?.data ? res.data : {};
      const pageMeta = (existing.pageMeta && typeof existing.pageMeta === "object") ? { ...existing.pageMeta } : {};
      pageMeta.blog = { title: seoMeta.title || "", description: seoMeta.description || "" };
      await updateSeoMeta({
        defaultTitle: existing.defaultTitle ?? "",
        defaultDescription: existing.defaultDescription ?? "",
        pageMeta,
        dynamicPageMeta: existing.dynamicPageMeta ?? {},
        jsonLd: existing.jsonLd ?? {},
      });
      setSeoMessage({ type: "success", text: "Blog SEO meta saved." });
      setTimeout(() => setSeoMessage(null), 4000);
    } catch (err) {
      setSeoMessage({ type: "error", text: err?.message || "Failed to save SEO meta." });
    } finally {
      setSeoLoading(false);
    }
  };

  const handleDeleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;
    try {
      setLoading(true);
      await deleteBlog(id);
      setSuccessMessage("Blog deleted successfully!");
      await fetchBlogs();
    } catch (err) {
      console.error("Error deleting blog:", err);
      setError("Failed to delete blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-4 uppercase" style={{ color: colors.text.primary }}>
          Blog Management
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "content", label: "Content" },
            { value: "seo", label: "SEO Meta" },
          ].map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium border whitespace-nowrap transition-colors uppercase cursor-pointer"
                style={{
                  borderColor: isActive ? colors.blue[600] : colors.neutral[200],
                  backgroundColor: isActive ? "rgba(32, 61, 162, 0.08)" : "transparent",
                  color: isActive ? colors.blue[600] : colors.text.primary,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "seo" && (
        <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200 space-y-4">
          <h3 className="text-xl font-bold uppercase" style={{ color: colors.text.primary }}>Blog Page – SEO Meta</h3>
          <p className="text-sm" style={{ color: colors.neutral[500] }}>
            Override the meta title and description for the Blog listing page. Leave blank to use the site-wide default.
          </p>
          {seoMessage && (
            <div
              className="p-3 rounded-lg"
              style={{
                backgroundColor: seoMessage.type === "success" ? "#D1FAE5" : "#FEE2E2",
                color: seoMessage.type === "success" ? "#065F46" : "#991B1B",
              }}
            >
              {seoMessage.text}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta title</label>
            <input
              type="text"
              value={seoMeta.title}
              onChange={(e) => setSeoMeta((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Blog page title for search engines"
              className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Meta description</label>
            <textarea
              value={seoMeta.description}
              onChange={(e) => setSeoMeta((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Short description for search engines (recommended 150–160 characters)"
              rows={3}
              className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 resize-y"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white, color: colors.text.primary }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={saveSeoMeta}
              disabled={seoLoading}
              className="px-6 py-2 rounded-lg text-white font-semibold cursor-pointer shadow-md hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {seoLoading ? "Saving..." : "Save SEO Meta"}
            </button>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-lg text-white" style={{ backgroundColor: colors.green[600] }}>
            {successMessage}
          </div>
        </div>
      )}

      {error && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div className="p-4 rounded-lg text-white" style={{ backgroundColor: colors.red[600] }}>
            {error}
          </div>
        </div>
      )}

      {activeTab === "content" && <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.white }}>
        <div className="flex items-center justify-between mb-6 gap-4">
          <h2 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
            All Blogs ({blogs.length})
          </h2>
          <button
            type="button"
            onClick={() => router.push("/admin/blog/new")}
            className="px-4 py-2 rounded-lg font-medium cursor-pointer text-white text-sm md:text-base"
            style={{ backgroundColor: colors.primary.main }}
          >
            + Create New Blog
          </button>
        </div>

        {loading ? (
          <p style={{ color: colors.neutral[500] }}>Loading blogs...</p>
        ) : blogs.length === 0 ? (
          <div className="space-y-2">
            <p style={{ color: colors.neutral[500] }}>No blogs created yet.</p>
            <button
              type="button"
              onClick={() => router.push("/admin/blog/new")}
              className="px-4 py-2 rounded-lg font-medium cursor-pointer text-white text-sm md:text-base"
              style={{ backgroundColor: colors.primary.main }}
            >
              + Create your first blog
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {blogs.map((blog) => (
              <div
                key={blog._id}
                className="border rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-all"
                style={{ borderColor: colors.neutral[200] }}
              >
                <div className="p-3 flex-1 min-w-0 flex flex-col">
                  <h3 className="text-sm font-semibold mb-1 truncate" style={{ color: colors.text.primary }}>
                    {blog.title}
                  </h3>
                  <p className="text-xs mb-2 line-clamp-2 flex-1" style={{ color: colors.neutral[500] }}>
                    {blog.description}
                  </p>
                  <p className="text-xs mb-1" style={{ color: colors.neutral[400] }}>
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </p>
                  {(Array.isArray(blog.categories) && blog.categories.length > 0) || blog.category ? (
                    <p className="text-xs truncate mb-3" style={{ color: colors.neutral[500] }} title={
                      Array.isArray(blog.categories) && blog.categories.length > 0
                        ? blog.categories.map((c) => String(c).trim().toLowerCase()).filter(Boolean).join(", ")
                        : String(blog.category || "").trim().toLowerCase()
                    }>
                      {Array.isArray(blog.categories) && blog.categories.length > 0
                        ? blog.categories.map((c) => String(c).trim().toLowerCase()).filter(Boolean).join(", ")
                        : String(blog.category || "").trim().toLowerCase()}
                    </p>
                  ) : (
                    <span className="mb-3 block" />
                  )}

                  <div className="flex gap-2 mt-auto">
                    <button
                      onClick={() => router.push(`/admin/blog/edit/${blog._id}`)}
                      disabled={loading}
                      title="Edit Blog"
                      className="p-2 rounded-lg border cursor-pointer hover:bg-gray-50 transition disabled:opacity-50 flex-1 flex items-center justify-center"
                      style={{ borderColor: colors.neutral[200] }}
                    >
                      <FaPencilAlt className="text-sm" />
                    </button>
                    <button
                      onClick={() => handleDeleteBlog(blog._id)}
                      disabled={loading}
                      title="Delete Blog"
                      className="p-2 rounded-lg border cursor-pointer hover:bg-red-50 transition disabled:opacity-50 flex-1 flex items-center justify-center"
                      style={{ borderColor: colors.neutral[200] }}
                    >
                      <IoTrashBin className="text-sm" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>}
    </div>
  );
}
