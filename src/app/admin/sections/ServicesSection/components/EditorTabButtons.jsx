"use client";

import { colors } from "@/config/colorConfig";
import { ADMIN_EDITOR_TABS } from "./constants";

export default function EditorTabButtons({ activeEditorTab, setActiveEditorTab }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
      {ADMIN_EDITOR_TABS.map((tab) => {
        const isActive = activeEditorTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveEditorTab(tab.key)}
            className="text-left p-3 rounded-md border transition-colors cursor-pointer"
            style={{
              borderColor: isActive ? colors.blue[600] : colors.neutral[200],
              backgroundColor: isActive
                ? "rgba(37, 99, 235, 0.08)"
                : colors.background.white,
            }}
          >
            <p
              className="text-sm font-semibold"
              style={{
                color: isActive ? colors.blue[700] : colors.text.primary,
              }}
            >
              {tab.label}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: colors.neutral[500] }}
            >
              {tab.description}
            </p>
          </button>
        );
      })}
    </div>
  );
}
