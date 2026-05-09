"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Plus, Trash, GripVertical, ChevronUp, ChevronDown, X } from "lucide-react";
import { MdAddPhotoAlternate } from "react-icons/md";
import { ROW_LAYOUT_OPTIONS } from "./constants";
import { serviceBlockKey } from "./serviceUtils";

const TinyEditor = dynamic(
  () => import("@/app/admin/components/TinyEditor"),
  { ssr: false }
);

/** Same as Home: no state update on keystroke (only on blur) so cursor doesn't jump. */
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

export default function ServiceCustomSectionBlocksEditor({
  sec,
  sectionIndex,
  updateCustomSection,
  uploadImage,
  setError,
  colors,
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
    const parts = layout.split("/").map(Number);
    const total = parts.reduce((a, b) => a + b, 0);
    return { parts, total };
  };

  return (
    <div className="space-y-4 border-t pt-4" style={{ borderColor: colors.neutral[200] }}>
      {/* Existing rows */}
      <div className="space-y-4">
        {rows.map((row, rowIndex) => {
          const colCount = getColumnCount(row.rowLayout);
          const { parts, total } = layoutCols(row.rowLayout || "100");

          return (
            <div key={rowIndex} className="space-y-0">
              <div
                className="rounded-lg border overflow-hidden"
                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
              >
                {/* Row header */}
                <div
                  className="flex items-center gap-2 px-4 py-2.5 border-b"
                  style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                >
                  <GripVertical size={16} style={{ color: colors.neutral[400] }} className="cursor-grab" />
                  <span className="text-sm font-semibold" style={{ color: colors.neutral[700] }}>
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
                    className="ml-auto p-1.5 rounded text-red-500 hover:bg-red-50 hover:text-red-600"
                    title="Remove row"
                  >
                    <Trash size={15} />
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
                      className="p-3 space-y-2 min-w-0 overflow-hidden"
                      style={{
                        borderRight: colIndex < colCount - 1
                          ? `1px dashed ${colors.neutral[200]}`
                          : "none",
                      }}
                    >
                      {/* Add buttons — hidden once a block exists in this column */}
                      {(!col.blocks || col.blocks.length === 0) && (
                        <div className="flex flex-wrap gap-2 justify-center">
                          <button
                            type="button"
                            onClick={() => addBlock(rowIndex, colIndex, "text")}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-medium"
                            style={{ borderColor: colors.blue[400], color: colors.blue[700], backgroundColor: "#f0f5ff" }}
                          >
                            <Plus size={12} /> Add Text
                          </button>
                          <button
                            type="button"
                            onClick={() => addBlock(rowIndex, colIndex, "image")}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs font-medium"
                            style={{ borderColor: colors.blue[400], color: colors.blue[700], backgroundColor: "#f0f5ff" }}
                          >
                            <Plus size={12} /> Add Image
                          </button>
                        </div>
                      )}

                      {/* Blocks — image: same as before; text: always-expanded like Home (TextBlockEditor) */}
                      {(col.blocks || []).map((block, blockIndex) => {
                        const fileKey = `${rowIndex}-${colIndex}-${blockIndex}`;

                        return (
                          <div key={block._key || blockIndex}>
                            {block.type === "image" ? (
                              <div
                                className="relative rounded-lg border overflow-hidden"
                                style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                              >
                                <input
                                  ref={(el) => { fileInputRefs.current[fileKey] = el; }}
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => handleImageUpload(rowIndex, colIndex, blockIndex, e)}
                                />
                                <button
                                  type="button"
                                  onClick={() => fileInputRefs.current[fileKey]?.click()}
                                  className="w-full h-[160px] flex items-center justify-center cursor-pointer hover:opacity-90"
                                  style={{ backgroundColor: colors.neutral[100] }}
                                >
                                  {block.image ? (
                                    <Image src={block.image} alt="" width={320} height={160} className="object-cover w-full h-full" unoptimized />
                                  ) : (
                                    <span className="text-sm flex flex-col items-center gap-1.5" style={{ color: colors.neutral[500] }}>
                                      <MdAddPhotoAlternate size={28} /> Upload image
                                    </span>
                                  )}
                                </button>
                                {block.image && (
                                  <div className="px-3 pb-2.5 pt-2 space-y-2.5">
                                    <div>
                                      <label className="block text-[11px] font-semibold mb-0.5" style={{ color: colors.neutral[600] }}>Alt Text</label>
                                      <input
                                        type="text"
                                        placeholder="Describe the image for accessibility"
                                        value={block.imageAlt ?? ""}
                                        onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageAlt: e.target.value })}
                                        className="w-full border rounded px-2 py-1.5 text-xs"
                                        style={{ borderColor: colors.neutral[200] }}
                                      />
                                    </div>
                                    <div className="flex gap-2">
                                      <div className="w-1/2">
                                        <label className="block text-[11px] font-semibold mb-0.5" style={{ color: colors.neutral[600] }}>Width (px)</label>
                                        <input
                                          type="number"
                                          placeholder="e.g. 800"
                                          value={block.imageWidth ?? ""}
                                          onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageWidth: e.target.value ? Number(e.target.value) : null })}
                                          className="w-full border rounded px-2 py-1.5 text-xs"
                                          style={{ borderColor: colors.neutral[200] }}
                                          min={0}
                                        />
                                      </div>
                                      <div className="w-1/2">
                                        <label className="block text-[11px] font-semibold mb-0.5" style={{ color: colors.neutral[600] }}>Height (px)</label>
                                        <input
                                          type="number"
                                          placeholder="e.g. 600"
                                          value={block.imageHeight ?? ""}
                                          onChange={(e) => updateBlock(rowIndex, colIndex, blockIndex, { imageHeight: e.target.value ? Number(e.target.value) : null })}
                                          className="w-full border rounded px-2 py-1.5 text-xs"
                                          style={{ borderColor: colors.neutral[200] }}
                                          min={0}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeBlock(rowIndex, colIndex, blockIndex)}
                                  className="absolute top-1 right-1 p-1 rounded bg-white/90 border text-red-500 hover:bg-red-50"
                                  style={{ borderColor: colors.neutral[200] }}
                                  title="Remove block"
                                >
                                  <Trash size={12} />
                                </button>
                              </div>
                            ) : (
                              <div
                                className="rounded-lg border overflow-hidden"
                                style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.white }}
                              >
                                <div
                                  className="flex items-center gap-2 px-3 py-2 border-b"
                                  style={{ borderColor: colors.neutral[200], backgroundColor: colors.neutral[50] }}
                                >
                                  <GripVertical size={16} style={{ color: colors.neutral[400] }} className="cursor-grab shrink-0" />
                                  <span className="text-sm font-medium" style={{ color: colors.neutral[700] }}>
                                    Text Block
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
                                <div className="p-3">
                                  <TextBlockEditor
                                    block={block}
                                    rowIndex={rowIndex}
                                    colIndex={colIndex}
                                    blockIndex={blockIndex}
                                    updateBlock={updateBlock}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Layout picker */}
      {showLayoutPicker && (
        <div
          className="rounded-xl border-2 p-5"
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
              <X size={16} />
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
                  style={{
                    borderColor: colors.neutral[200],
                    backgroundColor: "white",
                  }}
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

      {/* Add Content Row button */}
      {!showLayoutPicker && (
        <button
          type="button"
          onClick={() => setShowLayoutPicker(true)}
          className="w-full py-4 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition-colors hover:border-blue-400 hover:bg-blue-50/30"
          style={{ borderColor: colors.neutral[300], color: colors.neutral[500] }}
        >
          <Plus size={16} /> Add Content Row
        </button>
      )}
    </div>
  );
}
