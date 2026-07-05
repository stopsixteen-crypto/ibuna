import React, { useRef, useEffect, useState, useCallback } from "react";
import { useEdit } from "./EditContext";

/**
 * Inline-editable text. Reads value from `content.texts[pathKey]` (fallback to children/fallback).
 * In edit mode: becomes contentEditable, shows a subtle dashed outline, saves on blur.
 * Use `as` to change tag (default 'span'). For long text, set multiline=true.
 */
export default function EditableText({
  pathKey,
  fallback = "",
  as: As = "span",
  className = "",
  multiline = false,
  testid,
  style,
  children,
  ...rest
}) {
  const { content, editMode, save } = useEdit();
  const ref = useRef(null);
  const [saving, setSaving] = useState(false);

  const stored = content?.texts?.[pathKey];
  const value = (stored !== undefined && stored !== null) ? stored : (fallback || (typeof children === "string" ? children : ""));

  // Keep the DOM in sync if the stored value changes from elsewhere
  useEffect(() => {
    if (ref.current && !ref.current.matches(":focus")) {
      ref.current.textContent = value;
    }
  }, [value]);

  const onBlur = useCallback(async () => {
    const newVal = ref.current?.textContent ?? "";
    if (newVal === value) return;
    setSaving(true);
    try {
      const nextTexts = { ...(content?.texts || {}), [pathKey]: newVal };
      await save({ texts: nextTexts });
    } catch {
      // revert
      if (ref.current) ref.current.textContent = value;
    } finally {
      setSaving(false);
    }
  }, [content, pathKey, save, value]);

  const onKeyDown = (e) => {
    if (!multiline && e.key === "Enter") {
      e.preventDefault();
      ref.current?.blur();
    }
    if (e.key === "Escape") {
      if (ref.current) ref.current.textContent = value;
      ref.current?.blur();
    }
  };

  const editClass = editMode
    ? "outline outline-1 outline-dashed outline-[color:var(--sage-500)]/70 hover:bg-[color:var(--sage-100)]/60 rounded-sm px-1 -mx-1 cursor-text transition-colors"
    : "";

  return (
    <As
      ref={ref}
      data-testid={testid || `txt-${pathKey}`}
      contentEditable={editMode}
      suppressContentEditableWarning
      onBlur={editMode ? onBlur : undefined}
      onKeyDown={editMode ? onKeyDown : undefined}
      spellCheck={editMode}
      className={`${className} ${editClass} ${saving ? "opacity-60" : ""}`}
      style={style}
      {...rest}
    >
      {value}
    </As>
  );
}
