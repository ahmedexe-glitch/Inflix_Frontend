/**
 * Admin Blog section API service – CRUD for blogs.
 * Used by BlogSectionList and blog editor routes.
 */
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

export const getBlogs = async () => {
  try {
    const response = await fetch(`${BASE_URL}/blogs`, { cache: "no-store" });
    const json = await response.json();
    return json?.data ?? [];
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
};

export const getBlogById = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/blogs/${id}`, { cache: "no-store" });
    const json = await response.json();
    if (!response.ok) throw new Error(json?.message || "Failed to fetch blog");
    return json?.data ?? null;
  } catch (error) {
    console.error("Error fetching blog by id:", error);
    throw error;
  }
};

export const getBlogCategories = async () => {
  try {
    const response = await fetch(`${BASE_URL}/blogs/categories`, { cache: "no-store" });
    const json = await response.json();
    return json?.data ?? [];
  } catch (error) {
    console.error("Error fetching blog categories:", error);
    return [];
  }
};

/** Get allowed layout and image-position options for admin dropdowns. */
export const getLayoutOptions = async () => {
  try {
    const response = await fetch(`${BASE_URL}/blogs/layouts`, { cache: "no-store" });
    const json = await response.json();
    return json?.data ?? { layouts: [], imagePositions: [] };
  } catch (error) {
    console.error("Error fetching layout options:", error);
    return { layouts: [], imagePositions: [] };
  }
};

/** Upload a single image for a block; returns { url, publicId }. */
export const uploadBlockImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(`${BASE_URL}/blogs/upload-image`, {
    method: "POST",
    body: formData,
  });
  const json = await response.json();
  if (!json.success) throw new Error(json.message || "Upload failed");
  return { url: json.url, publicId: json.publicId };
};

export const createBlog = async (data, imageFile = null) => {
  try {
    if (!imageFile && !data.image) {
      // No file: send JSON so backend gets req.body from bodyParser
      const payload = {
        title: data.title ?? "",
        categories: Array.isArray(data.categories) ? data.categories : [],
        layout: data.layout ?? "image-left",
        body: data.body ?? "",
        blocksLayout: data.blocksLayout ?? "single",
        blocks: data.blocks != null ? data.blocks : [],
        contentRows: data.contentRows != null ? data.contentRows : [],
        author: data.author ?? "",
        faq: Array.isArray(data.faq) ? data.faq : [],
        imageAlt: data.imageAlt ?? "",
        imageWidth: data.imageWidth ?? null,
        imageHeight: data.imageHeight ?? null,
      };
      const response = await fetch(`${BASE_URL}/blogs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Create failed");
      return json?.data ?? null;
    }

    const formData = new FormData();
    formData.append("title", data.title ?? "");
    if (Array.isArray(data.categories)) formData.append("categories", JSON.stringify(data.categories));
    if (data.layout != null) formData.append("layout", data.layout);
    if (data.body != null) formData.append("body", data.body);
    if (data.blocksLayout != null) formData.append("blocksLayout", data.blocksLayout);
    if (data.blocks != null) formData.append("blocks", typeof data.blocks === "string" ? data.blocks : JSON.stringify(data.blocks));
    if (data.contentRows != null) formData.append("contentRows", typeof data.contentRows === "string" ? data.contentRows : JSON.stringify(data.contentRows));
    if (data.author != null) formData.append("author", data.author);
    if (Array.isArray(data.faq)) formData.append("faq", JSON.stringify(data.faq));
    if (data.imageAlt != null) formData.append("imageAlt", data.imageAlt);
    if (data.imageWidth != null && data.imageWidth !== "") formData.append("imageWidth", String(data.imageWidth));
    if (data.imageHeight != null && data.imageHeight !== "") formData.append("imageHeight", String(data.imageHeight));

    if (data.image) {
      formData.append("image", data.image);
    }

    if (imageFile) {
      formData.append("image", imageFile);
    }

    const response = await fetch(`${BASE_URL}/blogs`, {
      method: "POST",
      body: formData,
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.message || "Create failed");
    return json?.data ?? null;
  } catch (error) {
    console.error("Error creating blog:", error);
    throw error;
  }
};

export const updateBlog = async (id, data, imageFile = null) => {
  try {
    if (!imageFile && !data.image) {
      const payload = {
        title: data.title ?? "",
        categories: Array.isArray(data.categories) ? data.categories : [],
        layout: data.layout ?? "image-left",
        body: data.body ?? "",
        blocksLayout: data.blocksLayout ?? "single",
        blocks: data.blocks != null ? data.blocks : [],
        contentRows: data.contentRows != null ? data.contentRows : [],
        author: data.author ?? "",
        faq: Array.isArray(data.faq) ? data.faq : [],
        imageAlt: data.imageAlt ?? "",
        imageWidth: data.imageWidth ?? null,
        imageHeight: data.imageHeight ?? null,
      };
      const response = await fetch(`${BASE_URL}/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Update failed");
      return json?.data ?? null;
    }

    const formData = new FormData();
    formData.append("title", data.title ?? "");
    if (Array.isArray(data.categories)) formData.append("categories", JSON.stringify(data.categories));
    if (data.layout != null) formData.append("layout", data.layout);
    if (data.body != null) formData.append("body", data.body);
    if (data.blocksLayout != null) formData.append("blocksLayout", data.blocksLayout);
    if (data.blocks != null) formData.append("blocks", typeof data.blocks === "string" ? data.blocks : JSON.stringify(data.blocks));
    if (data.contentRows != null) formData.append("contentRows", typeof data.contentRows === "string" ? data.contentRows : JSON.stringify(data.contentRows));
    if (data.author != null) formData.append("author", data.author);
    if (Array.isArray(data.faq)) formData.append("faq", JSON.stringify(data.faq));
    if (data.imageAlt != null) formData.append("imageAlt", data.imageAlt);
    if (data.imageWidth != null && data.imageWidth !== "") formData.append("imageWidth", String(data.imageWidth));
    if (data.imageHeight != null && data.imageHeight !== "") formData.append("imageHeight", String(data.imageHeight));

    if (data.image) {
      formData.append("image", data.image);
    }

    if (imageFile) {
      formData.append("image", imageFile);
    }

    const response = await fetch(`${BASE_URL}/blogs/${id}`, {
      method: "PUT",
      body: formData,
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.message || "Update failed");
    return json?.data ?? null;
  } catch (error) {
    console.error("Error updating blog:", error);
    throw error;
  }
};

export const deleteBlog = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}/blogs/${id}`, {
      method: "DELETE",
    });
    const json = await response.json();
    return json?.success ?? false;
  } catch (error) {
    console.error("Error deleting blog:", error);
    throw error;
  }
};
