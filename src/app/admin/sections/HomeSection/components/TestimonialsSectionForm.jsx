"use client";

import { Plus, Pencil, Trash2 } from "lucide-react";
import { colors } from "@/config/colorConfig";
import Section from "./Section";
import Input from "./Input";
import Textarea from "./Textarea";

export default function TestimonialsSectionForm({
  testimonialSectionConfig,
  setTestimonialSectionConfig,
  updateTestimonialsSectionConfig,
  testimonialSectionSaving,
  setTestimonialSectionSaving,
  setError,
  setSuccess,
  showTestimonialForm,
  setShowTestimonialForm,
  testimonialId,
  testimonial,
  setTestimonial,
  avatarFile,
  setAvatarFile,
  resetTestimonialForm,
  saveTestimonialForm,
  loading,
  testimonialsList,
  openEditTestimonial,
  handleDeleteTestimonial,
}) {
  return (
    <Section title="Testimonials">
      <div className="mb-8 p-4 rounded-lg border border-slate-200 bg-slate-50">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">
          Section header (subtitle, title, description)
        </h4>
        <div className="space-y-3">
          <Input
            label="Subtitle"
            value={testimonialSectionConfig.sectionSubtitle}
            onChange={(v) =>
              setTestimonialSectionConfig((c) => ({
                ...c,
                sectionSubtitle: v,
              }))
            }
          />
          <Input
            label="Title"
            value={testimonialSectionConfig.sectionTitle}
            onChange={(v) =>
              setTestimonialSectionConfig((c) => ({
                ...c,
                sectionTitle: v,
              }))
            }
          />
          <Textarea
            label="Description"
            value={testimonialSectionConfig.sectionDescription}
            onChange={(v) =>
              setTestimonialSectionConfig((c) => ({
                ...c,
                sectionDescription: v,
              }))
            }
            rows={3}
          />
          <button
            type="button"
            onClick={async () => {
              try {
                setTestimonialSectionSaving(true);
                setError(null);
                setSuccess(false);
                await updateTestimonialsSectionConfig(testimonialSectionConfig);
                setSuccess(true);
                setTimeout(() => setSuccess(false), 3000);
              } catch (err) {
                setError(err?.message || "Failed to save section header");
              } finally {
                setTestimonialSectionSaving(false);
              }
            }}
            disabled={testimonialSectionSaving}
            className="px-4 py-2 rounded-md text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: colors.blue[600] }}
          >
            {testimonialSectionSaving ? "Saving..." : "Save section header"}
          </button>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button
          type="button"
          onClick={() => {
            resetTestimonialForm();
            setShowTestimonialForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-md border cursor-pointer border-slate-300 bg-white hover:bg-slate-100"
        >
          <Plus size={18} /> Add New Testimonial
        </button>
      </div>

      {showTestimonialForm && (
        <div className="mb-8 p-6 rounded-lg border-2 border-blue-200 bg-blue-50/50 space-y-4">
          <h4 className="text-sm font-semibold text-slate-700">
            {testimonialId ? "Edit testimonial" : "New testimonial"}
          </h4>
          <Textarea
            label="Testimonial Content"
            value={testimonial.content}
            onChange={(v) => setTestimonial({ ...testimonial, content: v })}
            rows={3}
          />
          <Input
            label="Client Name"
            value={testimonial.name}
            onChange={(v) => setTestimonial({ ...testimonial, name: v })}
          />
          <div>
            <label className="text-xs font-semibold text-slate-600 uppercase">
              Avatar (upload image)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={(e) =>
                setAvatarFile(e.target.files?.[0] ?? null)
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none file:mr-2 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700"
            />
            <p className="text-xs text-slate-500 mt-1">
              JPEG, PNG, GIF, WebP (max 5MB). Leave empty to keep current.
            </p>
            {(testimonial.avatar || avatarFile) && (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={
                    avatarFile
                      ? URL.createObjectURL(avatarFile)
                      : testimonial.avatar
                  }
                  alt="Avatar"
                  className="w-12 h-12 rounded-full object-cover border border-slate-300"
                />
                {avatarFile && (
                  <span className="text-xs text-slate-600">
                    New: {avatarFile.name}
                  </span>
                )}
              </div>
            )}
          </div>
          <Input
            label="Rating (1–5)"
            type="number"
            value={testimonial.rating}
            onChange={(v) =>
              setTestimonial({
                ...testimonial,
                rating: Number(v),
              })
            }
          />
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={saveTestimonialForm}
              disabled={loading}
              className="px-4 py-2 rounded-md text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: colors.blue[600] }}
            >
              {loading ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={resetTestimonialForm}
              className="px-4 py-2 rounded-md border border-slate-300 bg-white text-slate-700 text-sm font-semibold cursor-pointer hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testimonialsList.map((t) => (
          <div
            key={t._id}
            className="p-4 rounded-lg border border-slate-200 bg-slate-50 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                {t.avatar && t.avatar.startsWith("http") ? (
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-slate-300 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center shrink-0 text-slate-600 font-semibold text-sm">
                    {(t.name || "?").charAt(0).toUpperCase()}
                  </div>
                )}
                <p className="font-semibold text-slate-800 truncate">
                  {t.name || "Unnamed"}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditTestimonial(t)}
                  className="p-1.5 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                  title="Edit"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTestimonial(t._id)}
                  className="p-1.5 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-600 line-clamp-3">
              &ldquo;{t.content}&rdquo;
            </p>
            {t.rating != null && (
              <p className="text-xs text-slate-500 mt-2">
                Rating: {t.rating}/5
              </p>
            )}
          </div>
        ))}
      </div>
      {testimonialsList.length === 0 && !showTestimonialForm && (
        <p className="text-slate-500 text-sm py-4">
          No testimonials yet. Click &ldquo;Add New Testimonial&rdquo; to
          create one.
        </p>
      )}
    </Section>
  );
}
