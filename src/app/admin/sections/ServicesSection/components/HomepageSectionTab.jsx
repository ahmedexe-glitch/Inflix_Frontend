"use client";

import { colors } from "@/config/colorConfig";
import Input from "./Input";
import Textarea from "./Textarea";

export default function HomepageSectionTab({
  sectionConfig,
  setSectionConfig,
  saveSectionConfig,
  sectionSaving,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3
          className="text-lg capitalize font-semibold"
          style={{ color: colors.text.primary }}
        >
          Our Services section header
        </h3>
        <p className="mt-1 text-xs text-slate-600 max-w-2xl">
          This controls the text and CTAs above and below the services grid on
          the homepage.
        </p>
      </div>
      <div className="space-y-4">
        <Input
          label="Subtitle"
          placeholder="HOW WE CAN HELP"
          value={sectionConfig.sectionSubtitle}
          onChange={(v) =>
            setSectionConfig((p) => ({ ...p, sectionSubtitle: v }))
          }
        />
        <Input
          label="Title"
          placeholder="Our Amazing Services"
          value={sectionConfig.sectionTitle}
          onChange={(v) =>
            setSectionConfig((p) => ({ ...p, sectionTitle: v }))
          }
        />
        <Textarea
          label="Description"
          rows={3}
          placeholder="Inflix offers incredible IT services..."
          value={sectionConfig.sectionDescription}
          onChange={(v) =>
            setSectionConfig((p) => ({ ...p, sectionDescription: v }))
          }
        />
        <h4
          className="text-sm font-semibold mt-4 mb-2"
          style={{ color: colors.neutral[600] }}
        >
          CTA buttons (below services grid)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Button 1 text"
            placeholder="Contact Us"
            value={sectionConfig.sectionButton1Text}
            onChange={(v) =>
              setSectionConfig((p) => ({ ...p, sectionButton1Text: v }))
            }
          />
          <Input
            label="Button 1 URL (route or full URL)"
            placeholder="contact-us or https://..."
            value={sectionConfig.sectionButton1Url}
            onChange={(v) =>
              setSectionConfig((p) => ({ ...p, sectionButton1Url: v }))
            }
            normalizeUrlOnBlur
          />
          <Input
            label="Button 2 text"
            placeholder="Explore More"
            value={sectionConfig.sectionButton2Text}
            onChange={(v) =>
              setSectionConfig((p) => ({ ...p, sectionButton2Text: v }))
            }
          />
          <Input
            label="Button 2 URL (leave empty for &quot;scroll down&quot;)"
            placeholder="about or https://... or empty"
            value={sectionConfig.sectionButton2Url}
            onChange={(v) =>
              setSectionConfig((p) => ({ ...p, sectionButton2Url: v }))
            }
            normalizeUrlOnBlur
          />
        </div>
        <button
          onClick={saveSectionConfig}
          disabled={sectionSaving}
          className="px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60"
          style={{ backgroundColor: colors.blue[600] }}
        >
          {sectionSaving ? "Saving..." : "Save section header"}
        </button>
      </div>
    </div>
  );
}
