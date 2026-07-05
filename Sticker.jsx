import React, { useState, useRef, useEffect } from "react";
import { useEdit } from "./EditContext";
import { uploadFile, fileUrl } from "./api";
import { toast } from "sonner";

/**
 * A customizable floating decoration "slot".
 * - slotId: unique key for this slot (stored in content.stickers[slotId])
 * - defaultSize: number (px)
 * - animation: optional className (float-slow / float-med / float-fast / wiggle / bob)
 * - style: position styles (top/left/right/bottom/--r)
 * - render: function(size) => ReactNode — the default SVG when no custom image is set
 *
 * In edit mode, a small ✎ control appears on the sticker for upload / reset / hide / resize.
 */
export default function Sticker({ slotId, defaultSize = 80, animation = "", style = {}, render }) {
  const { content, editMode } = useEdit();
  const cfg = content?.stickers?.[slotId] || {};
  const mode = cfg.mode || "default";
  const size = cfg.size || defaultSize;

  if (mode === "hidden" && !editMode) return null;

  const isCustom = mode === "custom" && cfg.file_id;
  const ghost = mode === "hidden"; // visible faded in edit mode so you can un-hide

  const wrapperStyle = { ...style, width: size, height: size };
  const wrapperClass = `absolute ${animation} ${editMode ? "pointer-events-auto" : "pointer-events-none"} ${ghost ? "opacity-30" : ""}`;

  return (
    <div className={wrapperClass} style={wrapperStyle} data-testid={`sticker-${slotId}`}>
      {isCustom ? (
        <img
          src={fileUrl(cfg.file_id)}
          alt=""
          draggable={false}
          className="w-full h-full object-contain select-none"
          style={{ pointerEvents: "none" }}
        />
      ) : (
        <div style={{ pointerEvents: "none" }}>{render(size)}</div>
      )}
      {editMode && <StickerControl slotId={slotId} cfg={cfg} defaultSize={defaultSize} />}
    </div>
  );
}

function StickerControl({ slotId, cfg, defaultSize }) {
  const { content, save, passcode } = useEdit();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const popoverRef = useRef(null);

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const writeSticker = async (changes) => {
    const next = { ...(content?.stickers || {}), [slotId]: { ...cfg, ...changes } };
    await save({ stickers: next });
  };

  const onUpload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const file_id = await uploadFile(file, passcode);
      await writeSticker({ mode: "custom", file_id });
      toast.success("sticker swapped ✿");
    } catch (e) {
      const detail = e?.response?.data?.detail || e?.message || "upload failed";
      toast.error(`upload failed: ${detail}`);
    }
    setBusy(false);
  };

  const onReset = async () => {
    setBusy(true);
    try { await writeSticker({ mode: "default", file_id: null, size: null }); toast.success("reset"); }
    catch { toast.error("couldn't save"); }
    setBusy(false);
  };

  const onToggleHide = async () => {
    setBusy(true);
    try {
      await writeSticker({ mode: cfg.mode === "hidden" ? "default" : "hidden" });
    } catch { toast.error("couldn't save"); }
    setBusy(false);
  };

  const onSize = async (delta) => {
    setBusy(true);
    try {
      const current = cfg.size || defaultSize;
      const next = Math.max(20, Math.min(500, current + delta));
      await writeSticker({ size: next });
    } catch { toast.error("couldn't save"); }
    setBusy(false);
  };

  return (
    <>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        title="customize sticker"
        data-testid={`sticker-edit-${slotId}`}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] text-xs flex items-center justify-center shadow-md hover:scale-110 transition-transform z-10"
      >
        ✎
      </button>
      {open && (
        <div
          ref={popoverRef}
          onClick={(e) => e.stopPropagation()}
          className="absolute z-20 paper p-2 min-w-[180px] text-xs space-y-1.5"
          style={{ top: "calc(100% + 8px)", left: 0 }}
        >
          <div className="font-helv text-[10px] uppercase tracking-wider opacity-60 truncate">{slotId}</div>

          <label className="block">
            <span className={`block py-1.5 cursor-pointer text-center border border-[color:var(--ink)] rounded bg-[color:var(--cream)] hover:bg-[color:var(--sage-100)] ${busy ? "opacity-50" : ""}`}>
              {busy ? "..." : "↑ upload image"}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onUpload(e.target.files?.[0])}
              data-testid={`sticker-upload-${slotId}`}
            />
          </label>

          <button onClick={onReset} disabled={busy}
            className="block w-full py-1.5 border border-[color:var(--ink)] rounded hover:bg-[color:var(--sage-100)] disabled:opacity-50"
            data-testid={`sticker-reset-${slotId}`}>
            ↺ use default
          </button>

          <button onClick={onToggleHide} disabled={busy}
            className="block w-full py-1.5 border border-[color:var(--ink)] rounded hover:bg-[color:var(--sage-100)] disabled:opacity-50"
            data-testid={`sticker-toggle-${slotId}`}>
            {cfg.mode === "hidden" ? "👁 show" : "⊘ hide"}
          </button>

          <div className="flex items-center gap-1">
            <button onClick={() => onSize(-20)} disabled={busy}
              className="px-2 py-1.5 border border-[color:var(--ink)] rounded flex-1 disabled:opacity-50">−</button>
            <span className="px-1 text-center font-helv text-[10px]">{cfg.size || defaultSize}px</span>
            <button onClick={() => onSize(20)} disabled={busy}
              className="px-2 py-1.5 border border-[color:var(--ink)] rounded flex-1 disabled:opacity-50">+</button>
          </div>

          <button onClick={() => setOpen(false)}
            className="block w-full py-1 text-[color:var(--ink)]/60 hover:text-[color:var(--ink)]">close</button>
        </div>
      )}
    </>
  );
}
