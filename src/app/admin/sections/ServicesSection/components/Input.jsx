"use client";

import { colors } from "@/config/colorConfig";
import { normalizeRedirectUrl } from "@/app/admin/utils/normalizeRedirectUrl";

export default function Input({
  label,
  value,
  onChange,
  type = "text",
  className = "",
  placeholder,
  style,
  normalizeUrlOnBlur = false,
}) {
  const handleBlur = () => {
    if (normalizeUrlOnBlur && typeof value === "string") {
      const normalized = normalizeRedirectUrl(value);
      if (normalized !== value) onChange(normalized);
    }
  };

  return (
    <div className={className}>
      <label
        className="block text-sm font-semibold mb-1"
        style={{ color: colors.neutral[500] }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="w-full border rounded-md px-3 py-2"
        style={{ borderColor: colors.neutral[200], ...style }}
      />
    </div>
  );
}
