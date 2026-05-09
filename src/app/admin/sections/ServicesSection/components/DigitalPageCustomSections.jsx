"use client";

import { useState } from "react";
import { Plus, Trash, ChevronDown, ChevronRight } from "lucide-react";
import { colors } from "@/config/colorConfig";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import ServiceCustomSectionBlocksEditor from "./ServiceCustomSectionBlocksEditor";

export default function DigitalPageCustomSections({
  dsPageConfig,
  handleAddDsPageCustomSectionClick,
  removeDsPageCustomSection,
  updateDsPageCustomSection,
  saveDsPageConfig,
  dsPageSaving,
  setError,
}) {
  const sections = dsPageConfig.customSections || [];
  const [expandedIndex, setExpandedIndex] = useState(null);

  const uploadImage = async (file) => {
    const { url, publicId } = await uploadImageApi(file);
    return { url, publicId };
  };

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <h4
          className="text-md capitalize font-semibold"
          style={{ color: colors.neutral[600] }}
        >
          Custom sections (static Digital Services page)
        </h4>
        <button
          type="button"
          onClick={() => {
            handleAddDsPageCustomSectionClick();
            setExpandedIndex(sections.length);
          }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-md text-white text-sm cursor-pointer"
          style={{ backgroundColor: colors.blue[600] }}
        >
          <Plus size={14} /> Add section
        </button>
      </div>
      <p className="text-xs mb-3" style={{ color: colors.neutral[500] }}>
        These sections appear on the static `/digital-services` page (below
        the Areas of Expertise block). Click a section to expand or collapse.
      </p>

      <div className="space-y-3">
        {sections.length === 0 && (
          <p className="text-xs" style={{ color: colors.neutral[500] }}>
            No custom sections added yet.
          </p>
        )}
        {sections.map((sec, index) => {
          const isExpanded = expandedIndex === index;
          const summary = sec.contentRows?.length
            ? `${sec.contentRows.length} row(s)`
            : "Empty";
          return (
            <div
              key={index}
              className="rounded-lg border overflow-hidden"
              style={{
                borderColor: colors.neutral[200],
                backgroundColor: colors.background.light,
              }}
            >
              <div
                className="flex items-center justify-between gap-3 p-4 cursor-pointer hover:bg-opacity-90"
                style={{
                  backgroundColor: isExpanded
                    ? colors.neutral[100]
                    : undefined,
                }}
                onClick={() =>
                  setExpandedIndex(isExpanded ? null : index)
                }
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  {isExpanded ? (
                    <ChevronDown
                      size={18}
                      style={{
                        color: colors.neutral[600],
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <ChevronRight
                      size={18}
                      style={{
                        color: colors.neutral[600],
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <span
                    className="text-sm font-medium truncate"
                    style={{ color: colors.neutral[700] }}
                  >
                    Section {index + 1}
                  </span>
                  {!isExpanded && (
                    <span
                      className="text-xs truncate hidden sm:inline"
                      style={{ color: colors.neutral[500] }}
                    >
                      — {summary}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      !window.confirm(
                        "Are you sure you want to delete this custom section?"
                      )
                    )
                      return;
                    removeDsPageCustomSection(index);
                    if (expandedIndex === index) setExpandedIndex(null);
                    else if (expandedIndex > index)
                      setExpandedIndex(expandedIndex - 1);
                  }}
                  className="text-red-600 hover:underline text-sm flex items-center gap-1 shrink-0 p-1"
                >
                  <Trash size={14} /> Remove
                </button>
              </div>
              {isExpanded && (
                <div
                  className="p-4 pt-0 space-y-3 border-t"
                  style={{ borderColor: colors.neutral[200] }}
                >
                  <ServiceCustomSectionBlocksEditor
                    sec={sec}
                    sectionIndex={index}
                    updateCustomSection={updateDsPageCustomSection}
                    uploadImage={uploadImage}
                    setError={setError}
                    colors={colors}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        onClick={saveDsPageConfig}
        disabled={dsPageSaving}
        className="mt-4 px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {dsPageSaving ? "Saving..." : "Save Digital Services page"}
      </button>
    </>
  );
}
