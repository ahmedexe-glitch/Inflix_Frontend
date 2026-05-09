"use client";

import Section from "./Section";
import Input from "./Input";
import Textarea from "./Textarea";

export default function HeroSectionForm({
  hero,
  setHero,
  heroImage,
  setHeroImage,
  heroImagePreview,
  setHeroImagePreview,
  existingImageUrl,
  setExistingImageUrl,
}) {
  return (
    <Section title="Hero Section">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Title"
          value={hero.title}
          onChange={(v) => setHero({ ...hero, title: v })}
        />
        <Input
          label="Subtitle"
          value={hero.subtitle}
          onChange={(v) => setHero({ ...hero, subtitle: v })}
        />
      </div>

      <Textarea
        label="Description"
        value={hero.description}
        onChange={(v) => setHero({ ...hero, description: v })}
        rows={3}
      />

      <Input
        label="Button Text"
        value={hero.buttonText}
        onChange={(v) => setHero({ ...hero, buttonText: v })}
        className="w-48"
      />

      <Input
        label="Button URL (redirection)"
        value={hero.buttonUrl}
        onChange={(v) => setHero({ ...hero, buttonUrl: v })}
        placeholder="contact-us or https://..."
        normalizeUrlOnBlur
      />

      <div className="mt-6 p-4 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50">
        <label className="text-xs font-semibold text-slate-600 uppercase block mb-3">
          Hero Image
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setHeroImage(file);
              const reader = new FileReader();
              reader.onloadend = () => {
                setHeroImagePreview(reader.result);
              };
              reader.readAsDataURL(file);
            }
          }}
          className="block w-full text-sm text-slate-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100 cursor-pointer"
        />

        <p className="text-xs text-slate-500 mt-2">
          Supported formats: JPEG, PNG, GIF, WebP (Max 5MB)
        </p>

        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Alt text</label>
              <input
                type="text"
                value={hero.imageAlt ?? ""}
                onChange={(e) => setHero({ ...hero, imageAlt: e.target.value })}
                placeholder="Describe the image"
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Width (px)</label>
              <input
                type="number"
                min={0}
                value={hero.imageWidth ?? ""}
                onChange={(e) => setHero({ ...hero, imageWidth: e.target.value })}
                placeholder="e.g. 1200"
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Height (px)</label>
              <input
                type="number"
                min={0}
                value={hero.imageHeight ?? ""}
                onChange={(e) => setHero({ ...hero, imageHeight: e.target.value })}
                placeholder="e.g. 800"
                className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
              />
            </div>
          </div>

          {heroImagePreview && (
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Preview (New Image)
              </p>
              <img
                src={heroImagePreview}
                alt="Preview"
                className="max-w-xs h-auto rounded-md border border-slate-300"
              />
              <button
                type="button"
                onClick={() => {
                  setHeroImage(null);
                  setHeroImagePreview(null);
                }}
                className="mt-2 text-xs px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          )}

          {existingImageUrl && !heroImagePreview && (
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Current Image
              </p>
              <img
                src={existingImageUrl}
                alt="Current"
                className="max-w-xs h-auto rounded-md border border-slate-300"
              />
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
