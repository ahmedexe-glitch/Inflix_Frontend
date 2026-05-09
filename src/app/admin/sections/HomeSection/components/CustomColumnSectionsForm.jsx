"use client";

import { useRef } from "react";
import { Plus, Trash } from "lucide-react";
import Image from "next/image";
import { MdAddPhotoAlternate, MdTextFields } from "react-icons/md";
import { colors } from "@/config/colorConfig";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import JoditRichTextEditor from "@/app/admin/components/JoditRichTextEditor";
import Section from "./Section";

const INSERT_AFTER_OPTIONS = [
  { value: "hero", label: "After Hero" },
  { value: "cards", label: "After Cards" },
  { value: "ourServices", label: "After Our Services" },
  { value: "techLogoLoop", label: "After Tech / Projects Loop" },
  { value: "testimonials", label: "After Testimonials" },
  { value: "end", label: "End of page" },
];

function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)
    + (html.length > 60 ? "…" : "");
}

export default function CustomColumnSectionsForm({
  homeCustomColumnSections,
  addHomeCustomColumnSection,
  updateHomeCustomColumnSection,
  removeHomeCustomColumnSection,
  addBlockToSection,
  updateBlockInSection,
  removeBlockFromSection,
  saveHomeCustomColumnSections,
  homeCustomColumnSectionsSaving,
  uploadingImageKey,
  setUploadingImageKey,
  editingBlock,
  setEditingBlock,
  setError,
  loading,
}) {
  const fileInputRefs = useRef({});

  const handleImageBlockClick = (secIndex, blockIndex) => {
    const key = `${secIndex}-${blockIndex}`;
    const input = fileInputRefs.current[key];
    if (input) input.click();
  };

  const handleImageBlockFileChange = async (secIndex, blockIndex, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    const key = `${secIndex}-${blockIndex}`;
    try {
      setUploadingImageKey(key);
      setError(null);
      const { url } = await uploadImageApi(file);
      updateBlockInSection(secIndex, blockIndex, "image", url);
    } catch (err) {
      setError(err?.message || "Image upload failed");
    } finally {
      setUploadingImageKey(null);
    }
  };

  return (
    <Section title="Custom Column Sections">
      <p className="text-sm text-slate-600 mb-4">
        Add column-based sections like Services: add image and text blocks, choose layout (1, 2, or 3 columns).
        Block order determines position (e.g. image then text = image left). Each section can be placed anywhere on the home page.
      </p>
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={addHomeCustomColumnSection}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md text-white cursor-pointer"
          style={{ backgroundColor: colors.blue[600] }}
        >
          <Plus size={18} /> Add section
        </button>
      </div>
      <div className="space-y-6">
        {(homeCustomColumnSections || []).map((sec, secIndex) => (
          <div
            key={secIndex}
            className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-4"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-700">Section {secIndex + 1}</span>
              <button
                type="button"
                onClick={() => removeHomeCustomColumnSection(secIndex)}
                className="flex items-center gap-1 text-red-600 hover:underline text-sm"
              >
                <Trash size={14} /> Remove section
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Insert after</label>
                <select
                  value={sec.insertAfter ?? "end"}
                  onChange={(e) => updateHomeCustomColumnSection(secIndex, "insertAfter", e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                >
                  {INSERT_AFTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Blocks layout</label>
                <div className="flex gap-2">
                  {["single", "double", "triple"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => updateHomeCustomColumnSection(secIndex, "blocksLayout", opt)}
                      className="px-3 py-2 rounded-lg border text-sm"
                      style={{
                        borderColor: (sec.blocksLayout ?? "single") === opt ? colors.blue[600] : colors.neutral[200],
                        backgroundColor: (sec.blocksLayout ?? "single") === opt ? "#eff6ff" : "white",
                      }}
                    >
                      {opt === "single" ? "1 col" : opt === "double" ? "2 col" : "3 col"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Content blocks</label>
              <p className="text-xs text-slate-500 mb-2">
                Add image and text blocks. Use &quot;+ Image block&quot; or &quot;+ Text block&quot; below.
              </p>
              <div
                className={`grid gap-3 ${(sec.blocksLayout ?? "single") === "single" ? "grid-cols-1" : (sec.blocksLayout ?? "single") === "double" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"}`}
              >
                {(sec.blocks || []).map((block, blockIndex) => (
                  <div
                    key={block._key ?? blockIndex}
                    className="rounded-xl border-2 overflow-hidden"
                    style={{ borderColor: colors.neutral[200], backgroundColor: "white" }}
                  >
                    {block.type === "image" ? (
                      <>
                        <input
                          ref={(el) => {
                            fileInputRefs.current[`${secIndex}-${blockIndex}`] = el;
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageBlockFileChange(secIndex, blockIndex, e)}
                        />
                        <button
                          type="button"
                          onClick={() => handleImageBlockClick(secIndex, blockIndex)}
                          disabled={loading}
                          className="w-full max-w-[120px] h-[100px] flex items-center justify-center cursor-pointer hover:opacity-90 transition disabled:opacity-50 rounded-lg overflow-hidden shrink-0"
                          style={{ backgroundColor: colors.neutral[100] }}
                        >
                          {block.image ? (
                            <Image
                              src={block.image}
                              alt="Block"
                              width={120}
                              height={100}
                              className="w-full h-full object-cover"
                              unoptimized={!block.image?.includes("cloudinary.com")}
                            />
                          ) : (
                            <span className="text-xs" style={{ color: colors.neutral[500] }}>
                              <MdAddPhotoAlternate size={24} className="mx-auto mb-0.5 block" /> Add image
                            </span>
                          )}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditingBlock({ secIndex, blockIndex })}
                        className="w-full min-h-[100px] p-4 text-left cursor-pointer hover:opacity-90 transition flex flex-col"
                        style={{ backgroundColor: colors.neutral[50], color: colors.text.primary }}
                      >
                        {block.body && block.body.trim() ? (
                          <p className="text-sm line-clamp-4 wrap-break-word">{stripHtml(block.body) || "…"}</p>
                        ) : (
                          <span className="text-sm flex items-center gap-2" style={{ color: colors.neutral[500] }}>
                            <MdTextFields size={20} /> Click to add text
                          </span>
                        )}
                      </button>
                    )}
                    <div className="p-2 flex justify-end border-t" style={{ borderColor: colors.neutral[200] }}>
                      <button
                        type="button"
                        onClick={() => removeBlockFromSection(secIndex, blockIndex)}
                        disabled={(sec.blocks || []).length <= 1}
                        className="text-red-600 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Remove block
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => addBlockToSection(secIndex, "image")}
                  className="px-3 py-2 rounded-lg border text-sm hover:opacity-90 transition"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  + Image block
                </button>
                <button
                  type="button"
                  onClick={() => addBlockToSection(secIndex, "text")}
                  className="px-3 py-2 rounded-lg border text-sm hover:opacity-90 transition"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  + Text block
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {(!homeCustomColumnSections || homeCustomColumnSections.length === 0) && (
        <p className="text-slate-500 text-sm py-4">
          No custom column sections. Click &ldquo;Add section&rdquo; to add one.
        </p>
      )}
      <button
        type="button"
        onClick={saveHomeCustomColumnSections}
        disabled={homeCustomColumnSectionsSaving}
        className="mt-4 px-6 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {homeCustomColumnSectionsSaving ? "Saving..." : "Save custom column sections"}
      </button>

      {/* Modal: Edit text block */}
      {editingBlock != null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          onClick={() => setEditingBlock(null)}
        >
          <div
            className="rounded-xl border shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center border-slate-200">
              <h3 className="font-semibold text-slate-800">Edit text block</h3>
              <button
                type="button"
                onClick={() => setEditingBlock(null)}
                className="p-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1">
              <JoditRichTextEditor
                value={
                  homeCustomColumnSections?.[editingBlock.secIndex]?.blocks?.[editingBlock.blockIndex]?.body ?? ""
                }
                onChange={(value) =>
                  updateBlockInSection(editingBlock.secIndex, editingBlock.blockIndex, "body", value)
                }
                placeholder="Write content..."
                minHeight={220}
              />
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
