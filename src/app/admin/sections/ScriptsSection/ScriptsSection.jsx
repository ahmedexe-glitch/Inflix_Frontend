"use client";

import React, { useState, useEffect } from "react";
import { colors } from "@/config/colorConfig";
import { FiCode } from "react-icons/fi";
import { getScripts, updateScripts } from "./services/scriptsSectionService";

const PRESETS = [
  { id: "ahrefs", name: "Ahrefs", hint: "Paste script URL or inline snippet from Ahrefs" },
  { id: "google-search-console", name: "Google Search Console", hint: "Meta verification tag or script from GSC" },
  { id: "semrush", name: "Semrush", hint: "Paste script from Semrush Site Audit / position tracking" },
];

const defaultScript = (id, name) => ({
  id,
  name,
  type: "url",
  value: "",
  position: "head",
  enabled: false,
});

function ScriptRow({ script, preset, onChange, onRemove }) {
  const inputStyle = {
    borderColor: colors.neutral[200],
    backgroundColor: colors.background.white,
    color: colors.text.primary,
  };
  const isPreset = PRESETS.some((p) => p.id === script.id);

  return (
    <div
      className="border rounded-lg p-4 mb-4 w-full"
      style={{ borderColor: colors.neutral[200], backgroundColor: colors.background.light }}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        {isPreset ? (
          <span className="font-semibold text-base" style={{ color: colors.text.primary }}>
            {script.name}
          </span>
        ) : (
          <span className="font-semibold text-base" style={{ color: colors.text.primary }}>
            {script.name || "Untitled script"}
          </span>
        )}
        <label className="flex items-center gap-2 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={!!script.enabled}
            onChange={(e) => onChange({ ...script, enabled: e.target.checked })}
            className="rounded"
          />
          <span className="text-sm" style={{ color: colors.neutral[500] }}>Enable</span>
        </label>
      </div>
      {preset?.hint && (
        <p className="text-xs mb-2" style={{ color: colors.neutral[500] }}>{preset.hint}</p>
      )}
      {!isPreset && (
        <div className="mb-3">
          <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Label</label>
          <input
            type="text"
            value={script.name || ""}
            onChange={(e) => onChange({ ...script, name: e.target.value })}
            placeholder="e.g. Google Tag Manager, Hotjar, Ahrefs (body)"
            className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-0"
            style={inputStyle}
          />
        </div>
      )}
      <div className={`grid gap-3 ${isPreset ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Type</label>
          <select
            value={script.type || "url"}
            onChange={(e) => onChange({ ...script, type: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-0"
            style={inputStyle}
          >
            <option value="url">Script URL (src=...)</option>
            <option value="inline">Inline script / meta tag</option>
          </select>
        </div>
        {!isPreset && (
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>Place in</label>
            <select
              value={script.position || "head"}
              onChange={(e) => onChange({ ...script, position: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-0"
              style={inputStyle}
            >
              <option value="head">Head</option>
              <option value="body">Body</option>
            </select>
          </div>
        )}
      </div>
      <div className="mt-3">
        <label className="block text-sm font-medium mb-1" style={{ color: colors.neutral[500] }}>
          {script.type === "url" ? "Script URL" : "Inline code (e.g. meta tag or <script>...</script>)"}
        </label>
        {script.type === "url" ? (
          <input
            type="url"
            value={script.value || ""}
            onChange={(e) => onChange({ ...script, value: e.target.value.trim() })}
            placeholder="https://..."
            className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-0"
            style={inputStyle}
          />
        ) : (
          <textarea
            value={script.value || ""}
            onChange={(e) => onChange({ ...script, value: e.target.value })}
            placeholder="<meta name='google-site-verification' content='...' /> or <script>...</script>"
            rows={4}
            className="w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-offset-0 font-mono text-sm resize-y"
            style={inputStyle}
          />
        )}
      </div>
      {!isPreset && onRemove && (
        <button
          type="button"
          onClick={() => onRemove(script.id)}
          className="mt-3 text-sm px-3 py-1 rounded border cursor-pointer"
          style={{ borderColor: colors.red[600], color: colors.red[600] }}
        >
          Remove
        </button>
      )}
    </div>
  );
}

export default function ScriptsSection() {
  const [scripts, setScripts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: null, text: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await getScripts();
      if (res?.success && Array.isArray(res?.data?.scripts)) {
        const list = res.data.scripts;
        const ids = new Set(list.map((s) => s.id));
        const presetsWithDefaults = PRESETS.map((p) =>
          list.find((s) => s.id === p.id) || defaultScript(p.id, p.name)
        );
        const custom = list.filter((s) => !PRESETS.some((p) => p.id === s.id));
        setScripts([...presetsWithDefaults, ...custom]);
      } else {
        setScripts(PRESETS.map((p) => defaultScript(p.id, p.name)));
      }
    } catch (err) {
      setMessage({ type: "error", text: err?.message || "Failed to load scripts. Is the backend running?" });
      setScripts(PRESETS.map((p) => defaultScript(p.id, p.name)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleScriptChange = (updated) => {
    setScripts((prev) =>
      prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
    );
  };

  const addCustom = () => {
    const num = scripts.filter((s) => s.id.startsWith("custom-")).length + 1;
    setScripts((prev) => [
      ...prev,
      defaultScript(`custom-${num}`, `Custom ${num}`),
    ]);
  };

  const removeCustom = (id) => {
    setScripts((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: null, text: "" });
    setSaving(true);
    try {
      await updateScripts({ scripts });
      setMessage({ type: "success", text: "Scripts saved. They will appear on the site shortly." });
      setTimeout(() => setMessage({ type: null, text: "" }), 4000);
    } catch (err) {
      setMessage({ type: "error", text: err?.message || "Failed to save scripts." });
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    borderColor: colors.neutral[200],
    backgroundColor: colors.background.white,
    color: colors.text.primary,
  };

  if (loading) {
    return (
      <div className="p-4">
        <p style={{ color: colors.neutral[500] }}>Loading scripts...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2">
        <FiCode className="text-xl" style={{ color: colors.blue[600] }} />
        <h2 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
          Third-party scripts
        </h2>
      </div>
      <p className="mb-6 text-sm" style={{ color: colors.neutral[500] }}>
        Add meta tags, SEO verification, and analytics scripts. Presets (Ahrefs, Google Search Console, Semrush) go in the &lt;head&gt;. Custom scripts can be placed in head or body. Only enabled scripts are included.
      </p>

      {message.text && (
        <div className="fixed top-4 right-4 z-[100] max-w-md shadow-lg">
          <div
            className="p-3 rounded-lg"
            style={{
              backgroundColor: message.type === "success" ? "#D1FAE5" : "#FEE2E2",
              color: message.type === "success" ? "#065F46" : "#991B1B",
            }}
          >
            {message.text}
          </div>
        </div>
      )}

      <form onSubmit={handleSave}>
        {scripts.map((script) => (
          <ScriptRow
            key={script.id}
            script={script}
            preset={PRESETS.find((p) => p.id === script.id)}
            onChange={handleScriptChange}
            onRemove={PRESETS.some((p) => p.id === script.id) ? null : removeCustom}
          />
        ))}

        <div className="flex flex-wrap gap-3 mt-4">
          <button
            type="button"
            onClick={addCustom}
            className="px-4 py-2 rounded-lg border cursor-pointer text-sm font-medium"
            style={{ borderColor: colors.neutral[300], color: colors.text.primary }}
          >
            + Add custom script
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: colors.blue[600], color: colors.text.white }}
          >
            {saving ? "Saving..." : "Save scripts"}
          </button>
        </div>
      </form>
    </div>
  );
}
