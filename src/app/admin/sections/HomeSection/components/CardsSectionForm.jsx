"use client";

import { colors } from "@/config/colorConfig";
import { CARD_ICONS } from "@/config/cardIcons";
import Section from "./Section";
import Input from "./Input";
import Textarea from "./Textarea";

export default function CardsSectionForm({ cards, setCards }) {
  return (
    <Section title="Cards Content">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-200 p-5 bg-white shadow-sm"
          >
            {/* Title */}
            <Input
              label="Card Title"
              value={card.title}
              onChange={(v) => {
                const updated = [...cards];
                updated[i].title = v;
                setCards(updated);
              }}
            />

            {/* Description */}
            <div className="mt-4">
              <Textarea
                label="Description"
                value={card.description}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[i].description = v;
                  setCards(updated);
                }}
                rows={8}
              />
            </div>

            {/* Button Text */}
            <div className="mt-4">
              <Input
                label="Button Text"
                value={card.buttonText ?? ""}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[i].buttonText = v;
                  setCards(updated);
                }}
                placeholder="Learn more"
              />
            </div>

            {/* Button URL */}
            <div className="mt-4">
              <Input
                label="Button Link"
                value={card.buttonUrl ?? ""}
                onChange={(v) => {
                  const updated = [...cards];
                  updated[i].buttonUrl = v;
                  setCards(updated);
                }}
                placeholder="https://example.com"
                normalizeUrlOnBlur
              />
            </div>

            {/* Icon Picker */}
            <div className="mt-5">
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Icon
              </label>

              <div className="grid grid-cols-6 gap-2">
                {CARD_ICONS.map(({ key, Icon }) => {
                  const isSelected = (card.icon || "MdVerifiedUser") === key;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        const updated = [...cards];
                        updated[i].icon = key;
                        setCards(updated);
                      }}
                      className="w-10 h-10 rounded-lg border flex items-center justify-center transition-all"
                      style={{
                        borderColor: isSelected
                          ? colors.blue[600]
                          : colors.neutral[200],
                        backgroundColor: isSelected
                          ? "rgba(32, 61, 162, 0.08)"
                          : colors.background.white,
                        color: isSelected
                          ? colors.blue[600]
                          : colors.neutral[500],
                      }}
                      title={key}
                    >
                      <Icon className="text-lg" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}