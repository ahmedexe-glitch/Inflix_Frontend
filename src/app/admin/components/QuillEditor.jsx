"use client";

import { useEffect, useRef, useCallback } from "react";
import "react-quill/dist/quill.snow.css";

const TOOLBAR_CONTAINER = [
  ["undo", "redo"],
  [{ font: [false, "serif", "monospace"] }],
  [{ size: ["small", false, "large", "huge"] }],
  [{ header: [1, 2, 3, false] }],
  ["bold", "italic", "underline", "strike"],
  [{ script: "sub" }, { script: "super" }],
  [{ color: [] }, { background: [] }],
  [{ align: [] }],
  [{ list: "bullet" }, { list: "ordered" }],
  [{ indent: "-1" }, { indent: "+1" }],
  ["link", "image", "video"],
  ["blockquote", "code-block"],
  ["clean"],
];

const TOOLBAR_HANDLERS = {
  undo() {
    this.quill.history?.undo();
  },
  redo() {
    this.quill.history?.redo();
  },
};

function QuillEditor({ value = "", onChange, onBlur, placeholder, minHeight = 520 }) {
  const containerRef = useRef(null);
  const quillRef = useRef(null);
  const isInternalChange = useRef(false);

  const stableOnChange = useCallback((v) => onChange?.(v), [onChange]);
  const stableOnBlur = useCallback((v) => onBlur?.(v), [onBlur]);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;

    let mounted = true;
    let editor = null;
    const container = containerRef.current;

    function initEditor() {
      if (!mounted || !containerRef.current) return;
      if (!document.body.contains(container)) return;

      import("quill").then((quillModule) => {
        if (!mounted || !containerRef.current) return;

        const Quill = quillModule.default ?? quillModule;
        if (!Quill) return;

        const el = containerRef.current;
        if (!el || !document.body.contains(el)) return;

        editor = new Quill(el, {
          theme: "snow",
          placeholder: placeholder ?? "Start writing...",
          modules: {
            toolbar: {
              container: TOOLBAR_CONTAINER,
              handlers: TOOLBAR_HANDLERS,
            },
          },
        });

        quillRef.current = editor;

        const initial = value ?? "";
        if (initial) {
          editor.root.innerHTML = initial;
        }

        editor.on("text-change", () => {
          isInternalChange.current = true;
          const html = editor.root.innerHTML;
          stableOnChange(html === "<p><br></p>" ? "" : html);
        });

        editor.on("selection-change", (range) => {
          if (range == null && editor) {
            stableOnBlur(editor.root.innerHTML === "<p><br></p>" ? "" : editor.root.innerHTML);
          }
        });
      });
    }

    requestAnimationFrame(initEditor);

    return () => {
      mounted = false;
      quillRef.current = null;
    };
  }, []);

  useEffect(() => {
    const editor = quillRef.current;
    if (!editor || isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    const current = editor.root.innerHTML;
    const next = value ?? "";
    if (current !== next) {
      const sel = editor.getSelection();
      editor.root.innerHTML = next || "<p><br></p>";
      if (sel) editor.setSelection(sel);
    }
  }, [value]);

  const heightPx = typeof minHeight === "number" ? minHeight : parseInt(String(minHeight), 10) || 520;
  const editorMinHeight = `${Math.max(heightPx - 42, 400)}px`;
  return (
    <div className="quill-editor-wrapper" style={{ minHeight: `${heightPx}px` }}>
      <style dangerouslySetInnerHTML={{ __html: `.quill-editor-wrapper .ql-editor { min-height: ${editorMinHeight}; }` }} />
      <div ref={containerRef} className="quill-editor" />
    </div>
  );
}

export default QuillEditor;
