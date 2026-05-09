"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Plus, Trash, GripVertical, ChevronUp, ChevronDown, Upload, X } from "lucide-react";
import { colors } from "@/config/colorConfig";
import { ROW_LAYOUT_OPTIONS } from "@/app/admin/sections/ServicesSection/components/constants";
import { serviceBlockKey } from "@/app/admin/sections/ServicesSection/components/serviceUtils";

const TinyEditor = dynamic(
  () => import("@/app/admin/components/TinyEditor"),
  { ssr: false }
);

/** No state update on keystroke (only on blur) so cursor doesn't jump; ref holds latest content. */
function TextBlockEditor({ block, rowIndex, colIndex, blockIndex, updateBlock }) {
  const [localBody, setLocalBody] = useState(block?.body ?? "");
  const contentRef = useRef(block?.body ?? "");
  const blockKey = block?._key ?? `${rowIndex}-${colIndex}-${blockIndex}`;

  useEffect(() => {
    const initial = block?.body ?? "";
    setLocalBody(initial);
    contentRef.current = initial;
  }, [blockKey]);

  const handleChange = useCallback((newContent) => {
    const next = newContent ?? "";
    contentRef.current = next;
    setLocalBody(next);
  }, []);

  const handleBlur = useCallback((newContent) => {
    const content = newContent ?? contentRef.current ?? "";
    contentRef.current = content;
    setLocalBody(content);
    updateBlock(rowIndex, colIndex, blockIndex, { body: content });
  }, [rowIndex, colIndex, blockIndex, updateBlock]);

  return (
    <div className="min-w-0 max-w-full overflow-hidden">
      <TinyEditor
        value={localBody}
        setValue={handleChange}
        onBlur={() => handleBlur()}
      />
    </div>
  );
}

function getColumnCount(rowLayout) {
  return (rowLayout || "100").split("/").length;
}

function getColumnLabel(rowLayout) {
  const count = getColumnCount(rowLayout);
  return `${count} column${count > 1 ? "s" : ""}`;
}

export default function HomeCustomSectionBlocksEditor({
  sec,
  sectionIndex,
  updateCustomSection,
  uploadImage,
  setError,
}) {
  const rows = Array.isArray(sec.contentRows) ? sec.contentRows : [];
  const fileInputRefs = useRef({});
  const [showLayoutPicker, setShowLayoutPicker] = useState(false);

  const setContentRows = (nextRows) => {
    updateCustomSection(sectionIndex, "contentRows", nextRows);
  };

  const addRowWithLayout = (rowLayout) => {
    const colCount = getColumnCount(rowLayout);
    const columns = Array.from({ length: colCount }, () => ({ blocks: [] }));
    setContentRows([...rows, { rowLayout, columns }]);
    setShowLayoutPicker(false);
  };

  const removeRow = (rowIndex) => {
    setContentRows(rows.filter((_, i) => i !== rowIndex));
  };

  const addBlock = (rowIndex, colIndex, type) => {
    const row = rows[rowIndex];
    if (!row?.columns?.[colIndex]) return;
    const newBlock = type === "image"
      ? { type: "image", image: null, imageAlt: "", imageWidth: null, imageHeight: null, _key: serviceBlockKey() }
      : { type: "text", body: "", _key: serviceBlockKey() };
    const nextCols = row.columns.map((col, ci) =>
      ci === colIndex ? { ...col, blocks: [...(col.blocks || []), newBlock] } : col
    );
    const nextRows = rows.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    setContentRows(nextRows);
  };

  const updateBlock = (rowIndex, colIndex, blockIndex, updates) => {
    const row = rows[rowIndex];
    if (!row?.columns?.[colIndex]?.blocks?.[blockIndex]) return;
    const nextCols = row.columns.map((col, ci) => {
      if (ci !== colIndex) return col;
      return {
        ...col,
        blocks: col.blocks.map((b, bi) =>
          bi === blockIndex ? { ...b, ...updates } : b
        ),
      };
    });
    const nextRows = rows.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    setContentRows(nextRows);
  };

  const removeBlock = (rowIndex, colIndex, blockIndex) => {
    const row = rows[rowIndex];
    if (!row?.columns?.[colIndex]) return;
    const nextCols = row.columns.map((col, ci) => {
      if (ci !== colIndex) return col;
      return { ...col, blocks: (col.blocks || []).filter((_, bi) => bi !== blockIndex) };
    });
    const nextRows = rows.map((r, i) => (i === rowIndex ? { ...r, columns: nextCols } : r));
    setContentRows(nextRows);
  };

  const handleImageUpload = async (rowIndex, colIndex, blockIndex, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const { url } = await uploadImage(file);
      updateBlock(rowIndex, colIndex, blockIndex, { image: url });
    } catch (err) {
      setError?.(err?.message || "Image upload failed");
    }
  };

  const layoutCols = (layout) => {
    const parts = (layout || "100").split("/").map(Number);
    const total = parts.reduce((a, b) => a + b, 0);
    return { parts, total };
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold" style={{ color: colors.neutral[800] }}>
        Content Blocks <span className="text-red-500">*</span>
      </h3>

      {rows.map((row, rowIndex) => {
        const colCount = getColumnCount(row.rowLayout);
        const { parts, total } = layoutCols(row.rowLayout || "100");

        return (
          <div key={rowIndex} className="rounded-lg border overflow-hidden bg-white" style={{ borderColor: colors.neutral[200] }}>
            {/* Row header: drag, "Row N", "X columns", delete */}
            <div
              className="flex items-center gap-2 px-4 py-2.5 border-b"
              style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light ?? "#fafafa" }}
            >
              <GripVertical size={18} style={{ color: colors.neutral[500] }} className="cursor-grab shrink-0" />
              <span className="text-sm font-semibold" style={{ color: colors.neutral[800] }}>
                Row {rowIndex + 1}
              </span>
              <span
                className="px-2 py-0.5 rounded text-xs font-medium"
                style={{ backgroundColor: "#eff6ff", color: colors.blue[700] }}
              >
                {getColumnLabel(row.rowLayout)}
              </span>
              <button
                type="button"
                onClick={() => removeRow(rowIndex)}
                className="ml-auto p-1.5 rounded text-red-500 hover:bg-red-50 shrink-0"
                title="Delete row"
              >
                <Trash size={16} />
              </button>
            </div>

            {/* Columns grid */}
            <div
              className="grid gap-0"
              style={{ gridTemplateColumns: parts.map((p) => `${p}fr`).join(" ") }}
            >
              {(row.columns || []).slice(0, colCount).map((col, colIndex) => (
                <div
                  key={colIndex}
                  className="p-4 space-y-4 min-h-[120px] min-w-0 overflow-hidden"
                  style={{
                    borderRight: colIndex < colCount - 1 ? `1px solid ${colors.neutral[200]}` : "none",
                  }}
                >
                  {(!col.blocks || col.blocks.length === 0) && (
                    <div className="flex flex-wrap gap-2 justify-center py-6">
                      <button
                        type="button"
                        onClick={() => addBlock(rowIndex, colIndex, "text")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium"
                        style={{ borderColor: colors.blue[400], color: colors.blue[700], backgroundColor: "#f0f5ff" }}
                      >
                        <Plus size={14} /> Add Text
                      </button>
                      <button
                        type="button"
                        onClick={() => addBlock(rowIndex, colIndex, "image")}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium"
                        style={{ borderColor: colors.blue[400], color: colors.blue[700], backgroundColor: "#f0f5ff" }}
                      >
                        <Plus size={14} /> Add Image
                      </button>
                    </div>
                  )}

                  {(col.blocks || []).map((block, blockIndex) => (
                    <div
                      key={block._key || blockIndex}
                      className="rounded-lg border overflow-hidden bg-white"
                      style={{ borderColor: colors.neutral[200] }}
                    >
                      {/* Block header: drag, title, up, down, trash */}
                      <div
                        className="flex items-center gap-2 px-3 py-2 border-b"
                        style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                      >
                        <GripVertical size={16} style={{ color: colors.neutral[400] }} className="cursor-grab shrink-0" />
                        <span className="text-sm font-medium" style={{ color: colors.neutral[700] }}>
                          {block.type === "image" ? "Image Block" : "Text Block"}
                        </span>
                        <div className="ml-auto flex items-center gap-0.5 shrink-0">
                          <button type="button" className="p-1.5 rounded hover:bg-neutral-200" title="Move up">
                            <ChevronUp size={16} style={{ color: colors.neutral[500] }} />
                          </button>
                          <button type="button" className="p-1.5 rounded hover:bg-neutral-200" title="Move down">
                            <ChevronDown size={16} style={{ color: colors.neutral[500] }} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlock(rowIndex, colIndex, blockIndex)}
                            className="p-1.5 rounded text-red-500 hover:bg-red-50"
                            title="Remove block"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Block body — always visible, no collapse */}
                      {block.type === "image" ? (
                        <div className="p-4">
                          <input
                            ref={(el) => { fileInputRefs.current[`${rowIndex}-${colIndex}-${blockIndex}`] = el; }}
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/gif"
                            className="hidden"
                            onChange={(e) => handleImageUpload(rowIndex, colIndex, blockIndex, e)}
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRefs.current[`${rowIndex}-${colIndex}-${blockIndex}`]?.click()}
                            className="w-full min-h-[200px] flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed cursor-pointer hover:bg-slate-50 transition-colors py-8 px-4"
                            style={{ borderColor: colors.neutral[300], color: colors.neutral[500] }}
                          >
                            {block.image ? (
                              <div className="relative w-full max-h-[280px] flex items-center justify-center rounded overflow-hidden bg-neutral-100">
                                <Image
                                  src={block.image}
                                  alt={block.imageAlt || ""}
                                  width={400}
                                  height={280}
                                  className="object-contain max-h-[280px] w-auto"
                                  unoptimized
                                />
                              </div>
                            ) : (
                              <>
                                <Upload size={40} style={{ color: colors.neutral[400] }} />
                                <span className="text-sm font-medium">Click to upload an image</span>
                                <span className="text-xs">PNG, JPG, GIF up to 10MB</span>
                              </>
                            )}
                          </button>
                          {block.image && (
                            <div className="mt-3 space-y-2">
                              <div>
                                <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Alt text</label>
                                <input
                                  type="text"
                                  value={block.imageAlt ?? ""}
                                  onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageAlt: e.target.value })}
                                  placeholder="Describe the image"
                                  className="w-full border rounded px-2 py-1.5 text-sm"
                                  style={{ borderColor: colors.neutral[200] }}
                                />
                              </div>
                              <div className="flex gap-2">
                                <div className="flex-1">
                                  <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Width (px)</label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={block.imageWidth ?? ""}
                                    onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageWidth: e.target.value ? Number(e.target.value) : null })}
                                    placeholder="e.g. 800"
                                    className="w-full border rounded px-2 py-1.5 text-sm"
                                    style={{ borderColor: colors.neutral[200] }}
                                  />
                                </div>
                                <div className="flex-1">
                                  <label className="block text-xs font-semibold mb-1" style={{ color: colors.neutral[600] }}>Height (px)</label>
                                  <input
                                    type="number"
                                    min={0}
                                    value={block.imageHeight ?? ""}
                                    onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageHeight: e.target.value ? Number(e.target.value) : null })}
                                    placeholder="e.g. 600"
                                    className="w-full border rounded px-2 py-1.5 text-sm"
                                    style={{ borderColor: colors.neutral[200] }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-3">
                          <TextBlockEditor
                            block={block}
                            rowIndex={rowIndex}
                            colIndex={colIndex}
                            blockIndex={blockIndex}
                            updateBlock={updateBlock}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Layout picker modal */}
      {showLayoutPicker && (
        <div
          className="rounded-xl border-2 p-5 bg-white"
          style={{ borderColor: colors.blue[300], backgroundColor: "#f8faff" }}
        >
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-sm" style={{ color: colors.blue[700] }}>Select Row Layout</h3>
            <button
              type="button"
              onClick={() => setShowLayoutPicker(false)}
              className="p-1.5 rounded-lg hover:bg-white"
              style={{ color: colors.neutral[500] }}
            >
              <X size={18} />
            </button>
          </div>
          <p className="text-xs mb-4" style={{ color: colors.neutral[600] }}>Divide into columns. Select a layout:</p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {ROW_LAYOUT_OPTIONS.map((opt) => {
              const cols = opt.value.split("/").map(Number);
              const total = cols.reduce((a, b) => a + b, 0);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => addRowWithLayout(opt.value)}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors cursor-pointer hover:border-blue-400"
                  style={{ borderColor: colors.neutral[200], backgroundColor: "white" }}
                >
                  <div className="flex w-full gap-1 h-10">
                    {cols.map((col, ci) => (
                      <div
                        key={ci}
                        className="rounded"
                        style={{ flex: col / total, backgroundColor: colors.neutral[300] }}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium whitespace-nowrap" style={{ color: colors.neutral[600] }}>
                    {opt.label.replace(/\//g, " / ")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Content Row — dashed button */}
      {!showLayoutPicker && (
        <button
          type="button"
          onClick={() => setShowLayoutPicker(true)}
          className="w-full py-5 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-colors hover:border-blue-400 hover:bg-blue-50/30"
          style={{ borderColor: colors.neutral[300], color: colors.neutral[600] }}
        >
          <Plus size={20} /> Add Content Row
        </button>
      )}
    </div>
  );
}
