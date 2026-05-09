const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

/**
 * Upload an image file (e.g. for custom sections). Uses Multer + Cloudinary on backend.
 * @param {File} file - Image file from input
 * @returns {{ url: string, publicId: string }}
 */
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);
  const response = await fetch(`${BASE_URL}/upload/image`, {
    method: "POST",
    body: formData,
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json?.message || "Upload failed");
  }
  return { url: json.url, publicId: json.publicId };
};
