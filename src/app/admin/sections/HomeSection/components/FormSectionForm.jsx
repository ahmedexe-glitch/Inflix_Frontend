"use client";

import { colors } from "@/config/colorConfig";
import Section from "./Section";
import Input from "./Input";
import Textarea from "./Textarea";

export default function FormSectionForm({
  formSectionConfig,
  setFormSectionConfig,
  saveFormSectionConfig,
  formSectionSaving,
}) {
  return (
    <Section title="Form Section">
      
      <div className="space-y-4">
        <Input
          label="Main heading (line 1) – used as h1 for SEO"
          value={formSectionConfig.heading ?? ""}
          onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, heading: v }))}
          placeholder="e.g. DOMINATE THE DIGITAL ARENA WITH INFLIX"
        />
       
        <Textarea
          label="Description paragraph"
          value={formSectionConfig.description ?? ""}
          onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, description: v }))}
          rows={4}
        />
        <Input
          label="Tagline (below description)"
          value={formSectionConfig.tagline ?? ""}
          onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, tagline: v }))}
          placeholder="e.g. Our IT experts will reach out to you within 24 hours!"
        />
        <Textarea
          label="Benefits (one per line – bullet list on site)"
          value={
            Array.isArray(formSectionConfig.formBenefits)
              ? formSectionConfig.formBenefits.join("\n")
              : ""
          }
          onChange={(v) =>
            setFormSectionConfig((prev) => ({
              ...prev,
              formBenefits: v.split("\n").map((s) => s.trim()).filter(Boolean),
            }))
          }
          rows={4}
          placeholder="One benefit per line"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
          <Input
            label="Contact address"
            value={formSectionConfig.contactAddress ?? ""}
            onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, contactAddress: v }))}
          />
          <Input
            label="Contact email"
            value={formSectionConfig.contactEmail ?? ""}
            onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, contactEmail: v }))}
          />
          <Input
            label="Contact phone"
            value={formSectionConfig.contactPhone ?? ""}
            onChange={(v) => setFormSectionConfig((prev) => ({ ...prev, contactPhone: v }))}
          />
        </div>
      </div>
      <button
        type="button"
        onClick={saveFormSectionConfig}
        disabled={formSectionSaving}
        className="mt-4 px-6 py-2 rounded-md text-white font-semibold cursor-pointer disabled:opacity-50"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {formSectionSaving ? "Saving..." : "Save Form Section"}
      </button>
    </Section>
  );
}
