"use client";

import { normalizeRedirectUrl } from "@/app/admin/utils/normalizeRedirectUrl";

export default function Input({
  label,
  value,
  onChange,
  type = "text",
  className = "",
  placeholder,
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
      <label className="text-xs font-semibold text-slate-600 uppercase">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>
  );
}
