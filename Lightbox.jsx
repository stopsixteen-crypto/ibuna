import React, { useEffect, useCallback } from "react";
import { fileUrl } from "./api";

/**
 * Full-screen lightbox. Click outside / Esc to close. Arrows / on-screen buttons to navigate.
 * photos: [{ id, caption, stripCaption, index }]
 */
export default function Lightbox({ photos, index, onClose, onChange }) {
  const total = photos.length;
  const current = photos[index];

  const next = useCallback(() => onChange((index + 1) % total), [index, total, onChange]);
  const prev = useCallback(() => onChange((index - 1 + total) % total), [index, total, onChange]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, next, prev]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4 select-none"
      data-testid="lightbox"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-5 py-4 text-[color:var(--cream)] font-helv text-sm"
        onClick={(e) => e.stopPropagation()}>
        <div className="opacity-80" data-testid="lightbox-counter">{index + 1} / {total}</div>
        <div className="font-cute text-xl opacity-90" data-testid="lightbox-caption">
          {current.stripCaption || "us"}
        </div>
        <button onClick={onClose} data-testid="lightbox-close"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-xl">×</button>
      </div>

      {/* Image (object-contain — never crops, preserves aspect ratio) */}
      <img
        src={fileUrl(current.id)}
        alt={current.stripCaption || ""}
        onClick={(e) => e.stopPropagation()}
        data-testid="lightbox-image"
        className="max-w-[92vw] max-h-[82vh] object-contain shadow-2xl"
        draggable={false}
      />

      {/* Nav buttons */}
      {total > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            data-testid="lightbox-prev"
            className="absolute left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[color:var(--cream)] text-2xl"
            aria-label="previous"
          >‹</button>
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            data-testid="lightbox-next"
            className="absolute right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-[color:var(--cream)] text-2xl"
            aria-label="next"
          >›</button>
        </>
      )}

      {/* Thumbnail strip */}
      {total > 1 && (
        <div className="absolute bottom-4 left-0 right-0 px-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex gap-2 justify-center overflow-x-auto py-2">
            {photos.map((p, i) => (
              <button
                key={p.id + i}
                onClick={() => onChange(i)}
                data-testid={`lightbox-thumb-${i}`}
                className={`shrink-0 w-14 h-14 overflow-hidden rounded border-2 transition-all ${
                  i === index ? "border-[color:var(--cream)] scale-110" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={fileUrl(p.id)} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
