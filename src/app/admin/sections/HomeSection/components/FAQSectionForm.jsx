"use client";

import { Plus, Trash } from "lucide-react";
import { colors } from "@/config/colorConfig";
import Section from "./Section";
import Input from "./Input";
import Textarea from "./Textarea";

export default function FAQSectionForm({
  homeFaqSectionConfig,
  setHomeFaqSectionConfig,
  homeFaq,
  addHomeFaqItem,
  updateHomeFaqItem,
  removeHomeFaqItem,
  saveHomeFaq,
  homeFaqSaving,
}) {
  return (
    <Section title="FAQ section (after hero, above footer)">
    
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Input
          label="Section title"
          value={homeFaqSectionConfig.sectionTitle ?? ""}
          onChange={(v) => setHomeFaqSectionConfig((prev) => ({ ...prev, sectionTitle: v }))}
          placeholder="FAQ"
        />
        <Input
          label="Section subtitle"
          value={homeFaqSectionConfig.sectionSubtitle ?? ""}
          onChange={(v) => setHomeFaqSectionConfig((prev) => ({ ...prev, sectionSubtitle: v }))}
          placeholder="Frequently Asked Questions"
        />
      </div>
      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={addHomeFaqItem}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md text-white cursor-pointer"
          style={{ backgroundColor: colors.blue[600] }}
        >
          <Plus size={18} /> Add FAQ item
        </button>
      </div>
      <div className="space-y-4">
        {(homeFaq || []).map((item, index) => (
          <div
            key={index}
            className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-700">FAQ {index + 1}</span>
              <button
                type="button"
                onClick={() => removeHomeFaqItem(index)}
                className="flex items-center gap-1 text-red-600 hover:underline text-sm"
              >
                <Trash size={14} /> Remove
              </button>
            </div>
            <Input
              label="Question"
              value={item.question ?? ""}
              onChange={(v) => updateHomeFaqItem(index, "question", v)}
              placeholder="e.g. What services do you offer?"
            />
            <Textarea
              label="Answer"
              value={item.answer ?? ""}
              onChange={(v) => updateHomeFaqItem(index, "answer", v)}
              rows={3}
              placeholder="Your answer..."
            />
          </div>
        ))}
      </div>
      {(!homeFaq || homeFaq.length === 0) && (
        <p className="text-slate-500 text-sm py-4">No FAQ items. Click &ldquo;Add FAQ item&rdquo; to add one.</p>
      )}
      <button
        type="button"
        onClick={saveHomeFaq}
        disabled={homeFaqSaving}
        className="mt-4 px-6 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {homeFaqSaving ? "Saving..." : "Save FAQ"}
      </button>
    </Section>
  );
}
