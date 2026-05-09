"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef } from "react";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

/* Toolbar order and features matching 4.1.2-style UI (image): Row1 = undo, redo, font, size, paragraph; Row2 = B, U, I, S, sub, sup, eraser, brush, align; Row3 = ul, hr, ol, table, link, image, video, fullsize, source */
const BUTTONS_LG = [
  "undo",
  "redo",
  "|",
  "font",
  "fontsize",
  "paragraph",
  "\n",
  "bold",
  "underline",
  "italic",
  "strikethrough",
  "subscript",
  "superscript",
  "|",
  "eraser",
  "|",
  "brush",
  "|",
  "align",
  "\n",
  "ul",
  "hr",
  "ol",
  "|",
  "table",
  "|",
  "link",
  "image",
  "video",
  "|",
  "fullsize",
  "|",
  "source",
];

const BUTTONS_MD = [
  "undo",
  "redo",
  "|",
  "font",
  "fontsize",
  "paragraph",
  "\n",
  "bold",
  "underline",
  "italic",
  "strikethrough",
  "|",
  "eraser",
  "|",
  "brush",
  "|",
  "align",
  "\n",
  "ul",
  "hr",
  "ol",
  "|",
  "table",
  "|",
  "link",
  "image",
  "video",
  "|",
  "fullsize",
  "|",
  "source",
];

const BUTTONS_SM = [
  "bold",
  "underline",
  "italic",
  "strikethrough",
  "|",
  "brush",
  "|",
  "align",
  "|",
  "ul",
  "ol",
  "|",
  "link",
  "image",
  "|",
  "source",
];

export default function JoditRichTextEditor({
  value = "",
  onChange,
  onBlur: onBlurProp,
  placeholder = "## Start writing...",
  minHeight = 320,
  minWidth,
}) {
  const editorRef = useRef(null);

  const config = useMemo(
    () => ({
      readonly: false,
      placeholder,
      height: minHeight,
      width: "100%",
      maxWidth: "100%",
      showPlaceholder: true,
      toolbar: true,
      toolbarAdaptive: false,
      toolbarSticky: false,
      zIndex: 99999,
      iframe: false,
      askBeforePasteHTML: false,
      askBeforePasteFromWord: false,
      defaultActionOnPaste: "insert_clear_html",
      popupRoot: typeof document !== "undefined" ? document.body : undefined,
      beautifyHTML: true,
      useSearch: true,
      spellcheck: true,
      showCharsCounter: false,
      showWordsCounter: false,
      showXPathInStatusbar: false,
      // 4.1.2-style: larger toolbar buttons for bolder icon appearance
      toolbarButtonSize: "middle",
      // Avoid "Selection is collapsed" runtime error when pressing Backspace/Delete in edge cases
      disablePlugins: ["backspace"],
      buttons: BUTTONS_LG,
      buttonsMD: BUTTONS_MD,
      buttonsSM: BUTTONS_SM,
      uploader: {
        insertImageAsBase64URI: true,
        imagesExtensions: ["jpg", "jpeg", "png", "gif", "webp", "svg"],
      },
      // Open "Text" color tab first in the brush (color) popup so admins can easily set text color
      colorPickerDefaultTab: "color",
      style: {
        font: "14px/1.6 var(--font-raleway, sans-serif)",
        wordBreak: "break-word",
        overflowWrap: "break-word",
        maxWidth: "100%",
      },
    }),
    [placeholder, minHeight]
  );

  return (
    <div className="min-w-0 max-w-full overflow-hidden" style={minWidth ? { minWidth } : undefined}>
      <JoditEditor
        ref={editorRef}
        value={value}
        config={config}
        tabIndex={1}
        onBlur={(newContent) => {
          onChange?.(newContent);
          onBlurProp?.(newContent);
        }}
        onChange={(newContent) => onChange?.(newContent)}
      />
    </div>
  );
}
