"use client";

import { colors } from "@/config/colorConfig";

export default function Section({ title, children }) {
  return (
    <div className="space-y-4">
      <h3
        className="text-lg font-semibold text-slate-700 border-l-4 pl-3 uppercase"
        style={{ borderColor: colors.blue[600] }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}
