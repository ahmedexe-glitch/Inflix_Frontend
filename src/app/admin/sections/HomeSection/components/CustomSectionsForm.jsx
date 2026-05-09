"use client";

import { Plus, Trash } from "lucide-react";
import { colors } from "@/config/colorConfig";
import { uploadImage as uploadImageApi } from "@/utils/uploadApi";
import Section from "./Section";
import HomeCustomSectionBlocksEditor from "./HomeCustomSectionBlocksEditor";

const INSERT_AFTER_OPTIONS = [
  { value: "hero", label: "After Hero" },
  { value: "cards", label: "After Cards" },
  { value: "ourServices", label: "After Our Services" },
  { value: "techLogoLoop", label: "After Tech / Projects Loop" },
  { value: "testimonials", label: "After Testimonials" },
  { value: "end", label: "End of page" },
];

export default function CustomSectionsForm({
  homeCustomSections,
  addHomeCustomSection,
  updateHomeCustomSection,
  removeHomeCustomSection,
  saveHomeCustomSections,
  homeCustomSectionsSaving,
  setError,
}) {
  const uploadImage = async (file) => {
    const { url, publicId } = await uploadImageApi(file);
    return { url, publicId };
  };

  return (
    <Section title="Home page custom sections">
      <p className="text-sm text-slate-600 mb-4">
        Add sections that appear between existing home page blocks. Choose where each section appears using the dropdown.
      </p>
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={addHomeCustomSection}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md text-white cursor-pointer uppercase"
          style={{ backgroundColor: colors.blue[600] }}
        >
          <Plus size={18} /> Add custom section
        </button>
      </div>
      <div className="space-y-6">
        {(homeCustomSections || []).map((sec, index) => (
          <div
            key={index}
            className="rounded-lg border overflow-hidden p-4"
            style={{ borderColor: colors.neutral[200], backgroundColor: "white" }}
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="text-sm font-semibold uppercase" style={{ color: colors.neutral[800] }}>
                Section {index + 1}
              </span>
              <span
                className="px-2 py-0.5 rounded text-xs font-medium"
                style={{ backgroundColor: "#eff6ff", color: colors.blue[700] }}
              >
                {INSERT_AFTER_OPTIONS.find((o) => o.value === (sec.insertAfter ?? "end"))?.label || "End of page"}
              </span>
              <button
                type="button"
                onClick={() => {
                if (!window.confirm("Are you sure you want to remove this section?")) return;
                removeHomeCustomSection(index);
              }}
                className="text-red-600 hover:underline text-sm flex items-center gap-1 shrink-0 p-1"
              >
                <Trash size={14} /> Remove
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase">Insert after</label>
              <select
                value={sec.insertAfter ?? "end"}
                onChange={(e) => updateHomeCustomSection(index, "insertAfter", e.target.value)}
                className="w-full max-w-xs rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                {INSERT_AFTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <HomeCustomSectionBlocksEditor
              sec={sec}
              sectionIndex={index}
              updateCustomSection={updateHomeCustomSection}
              uploadImage={uploadImage}
              setError={setError}
            />
          </div>
        ))}
      </div>
      {(!homeCustomSections || homeCustomSections.length === 0) && (
        <p className="text-slate-500 text-sm py-4">No custom sections. Click &ldquo;Add custom section&rdquo; to add one.</p>
      )}
      <button
        type="button"
        onClick={saveHomeCustomSections}
        disabled={homeCustomSectionsSaving}
        className="mt-4 px-6 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed uppercase"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {homeCustomSectionsSaving ? "Saving..." : "Save custom sections"}
      </button>
    </Section>
  );
}
