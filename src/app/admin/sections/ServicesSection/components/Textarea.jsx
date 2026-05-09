"use client";

import { colors } from "@/config/colorConfig";

export default function Textarea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}) {
  return (
    <div>
      <label
        className="block text-sm font-semibold mb-1"
        style={{ color: colors.neutral[500] }}
      >
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border rounded-md px-3 py-2"
        style={{ borderColor: colors.neutral[200] }}
      />
    </div>
  );
}
