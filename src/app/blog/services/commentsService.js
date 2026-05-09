/**
 * Blog comments API – get and post comments/replies for a blog post.
 */
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/**
 * @param {string} blogId - Blog _id
 * @returns {Promise<Array>} Flat list of comments (each may have parentId for replies)
 */
export const getComments = async (blogId) => {
  if (!blogId) return [];
  try {
    const response = await fetch(`${BASE_URL}/blogs/${blogId}/comments`, { cache: "no-store" });
    const json = await response.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch (error) {
    console.error("Error fetching comments:", error);
    return [];
  }
};

/**
 * @param {string} blogId - Blog _id
 * @param {{ name: string, email: string, text: string, parentId?: string }} payload
 * @returns {Promise<{ success: boolean, data?: object, message?: string }>}
 */
export const postComment = async (blogId, payload) => {
  if (!blogId || !payload?.name?.trim() || !payload?.email?.trim() || !payload?.text?.trim()) {
    return { success: false, message: "Name, email, and comment are required" };
  }
  try {
    const response = await fetch(`${BASE_URL}/blogs/${blogId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        text: payload.text.trim(),
        parentId: payload.parentId || null,
      }),
    });
    const json = await response.json();
    if (!response.ok) {
      return { success: false, message: json?.message || "Failed to post comment" };
    }
    return { success: true, data: json.data };
  } catch (error) {
    console.error("Error posting comment:", error);
    return { success: false, message: "Failed to post comment" };
  }
};
