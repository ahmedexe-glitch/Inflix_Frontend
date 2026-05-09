"use client";

import dynamic from "next/dynamic";
import { colors } from "@/config/colorConfig";
import Input from "./Input";

const TinyEditor = dynamic(
  () => import("@/app/admin/components/TinyEditor"),
  { ssr: false }
);

export default function DigitalPageHeroExpertise({
  dsPageConfig,
  setDsPageConfig,
  dsExpertiseImageFile,
  setDsExpertiseImageFile,
  saveDsPageConfig,
  dsPageSaving,
}) {
  return (
    <>
      <div>
        <h3
          className="text-lg font-semibold"
          style={{ color: colors.text.primary }}
        >
          Digital Services page
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Controls the hero and &quot;Areas of Expertise&quot; content for the
          `/digital-services` page, plus any static custom sections below it.
        </p>
      </div>

      <div className="mb-6">
        <h4
          className="text-md font-semibold mb-3"
          style={{ color: colors.neutral[600] }}
        >
          Hero section
        </h4>
        <div className="space-y-3">
          <Input
            label="Title"
            placeholder="Inflix IT Services for"
            value={dsPageConfig.dsHeroTitle}
            onChange={(v) =>
              setDsPageConfig((p) => ({ ...p, dsHeroTitle: v }))
            }
          />
          <div>
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: colors.neutral[500] }}
            >
              Description
            </label>
            <TinyEditor
              value={dsPageConfig.dsHeroDescription ?? ""}
              setValue={(v) =>
                setDsPageConfig((p) => ({ ...p, dsHeroDescription: v ?? "" }))
              }
            />
          </div>
          <Input
            label="Button text"
            placeholder="Innovate With Us"
            value={dsPageConfig.dsHeroButtonText}
            onChange={(v) =>
              setDsPageConfig((p) => ({ ...p, dsHeroButtonText: v }))
            }
          />
          <Input
            label="Button URL (where to redirect on click)"
            placeholder="contact-us or https://..."
            value={dsPageConfig.dsHeroButtonUrl}
            onChange={(v) =>
              setDsPageConfig((p) => ({ ...p, dsHeroButtonUrl: v }))
            }
            normalizeUrlOnBlur
          />
        </div>
      </div>

      <div className="mb-2">
        <h4
          className="text-md font-semibold mb-3"
          style={{ color: colors.neutral[600] }}
        >
          Areas of Expertise section
        </h4>
        <div className="space-y-3">
          <Input
            label="Heading"
            placeholder="Areas of Expertise"
            value={dsPageConfig.dsExpertiseHeading}
            onChange={(v) =>
              setDsPageConfig((p) => ({ ...p, dsExpertiseHeading: v }))
            }
          />
          <div>
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: colors.neutral[500] }}
            >
              Description
            </label>
            <TinyEditor
              value={dsPageConfig.dsExpertiseDescription ?? ""}
              setValue={(v) =>
                setDsPageConfig((p) => ({ ...p, dsExpertiseDescription: v ?? "" }))
              }
            />
          </div>
          <div>
            <label
              className="block text-sm font-semibold mb-1"
              style={{ color: colors.neutral[500] }}
            >
              Expertise image (upload)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(e) =>
                setDsExpertiseImageFile(e.target.files?.[0] ?? null)
              }
              className="w-full border rounded-md px-3 py-2 file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700"
              style={{ borderColor: colors.neutral[200] }}
            />
            <p
              className="text-xs mt-1"
              style={{ color: colors.neutral[500] }}
            >
              JPEG, PNG, GIF, WebP (max 5MB). Leave empty to keep current.
            </p>
            {(dsPageConfig.dsExpertiseImageUrl || dsExpertiseImageFile) && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={
                    dsExpertiseImageFile
                      ? URL.createObjectURL(dsExpertiseImageFile)
                      : dsPageConfig.dsExpertiseImageUrl
                  }
                  alt={dsPageConfig.dsExpertiseImageAlt || "Expertise"}
                  className="max-w-[180px] h-auto rounded border"
                  style={{ borderColor: colors.neutral[200] }}
                />
                {dsExpertiseImageFile && (
                  <span className="text-xs text-slate-600">
                    New: {dsExpertiseImageFile.name}
                  </span>
                )}
              </div>
            )}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  className="block text-xs font-semibold mb-1"
                  style={{ color: colors.neutral[500] }}
                >
                  Alt text
                </label>
                <input
                  type="text"
                  value={dsPageConfig.dsExpertiseImageAlt ?? ""}
                  onChange={(e) =>
                    setDsPageConfig((p) => ({
                      ...p,
                      dsExpertiseImageAlt: e.target.value,
                    }))
                  }
                  placeholder="Describe the image"
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  style={{ borderColor: colors.neutral[200] }}
                />
              </div>
              <div>
                <label
                  className="block text-xs font-semibold mb-1"
                  style={{ color: colors.neutral[500] }}
                >
                  Width (px)
                </label>
                <input
                  type="number"
                  min={0}
                  value={dsPageConfig.dsExpertiseImageWidth ?? ""}
                  onChange={(e) =>
                    setDsPageConfig((p) => ({
                      ...p,
                      dsExpertiseImageWidth: e.target.value,
                    }))
                  }
                  placeholder="e.g. 560"
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  style={{ borderColor: colors.neutral[200] }}
                />
              </div>
              <div>
                <label
                  className="block text-xs font-semibold mb-1"
                  style={{ color: colors.neutral[500] }}
                >
                  Height (px)
                </label>
                <input
                  type="number"
                  min={0}
                  value={dsPageConfig.dsExpertiseImageHeight ?? ""}
                  onChange={(e) =>
                    setDsPageConfig((p) => ({
                      ...p,
                      dsExpertiseImageHeight: e.target.value,
                    }))
                  }
                  placeholder="e.g. 420"
                  className="w-full border rounded-md px-3 py-2 text-sm"
                  style={{ borderColor: colors.neutral[200] }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={saveDsPageConfig}
        disabled={dsPageSaving}
        className="px-4 py-2 rounded-md cursor-pointer text-white disabled:opacity-60"
        style={{ backgroundColor: colors.blue[600] }}
      >
        {dsPageSaving ? "Saving..." : "Save Digital Services page"}
      </button>
    </>
  );
}
