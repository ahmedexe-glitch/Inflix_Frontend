"use client";

export default function Textarea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-slate-600 uppercase">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>
  );
}
