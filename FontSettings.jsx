import React, { useEffect, useMemo, useState } from "react";
import { useEdit } from "./EditContext";
import { toast } from "sonner";

// Curated font list grouped by personality. Each entry: { name, css, family }.
// `family` is what we set in CSS; `css` is the Google Fonts URL slug.
export const FONT_LIBRARY = [
  // System / classic
  { name: "Helvetica Neue", family: "'Helvetica Neue', Helvetica, Arial, sans-serif", system: true },
  { name: "Inter", css: "Inter:wght@400;600;700", family: "'Inter', sans-serif" },
  { name: "Manrope", css: "Manrope:wght@400;600;700", family: "'Manrope', sans-serif" },
  { name: "DM Sans", css: "DM+Sans:wght@400;600;700", family: "'DM Sans', sans-serif" },
  { name: "Poppins", css: "Poppins:wght@400;600;700", family: "'Poppins', sans-serif" },
  { name: "Work Sans", css: "Work+Sans:wght@400;600;700", family: "'Work Sans', sans-serif" },
  { name: "Space Grotesk", css: "Space+Grotesk:wght@400;600;700", family: "'Space Grotesk', sans-serif" },
  // Serif / elegant
  { name: "Playfair Display", css: "Playfair+Display:wght@400;600;700", family: "'Playfair Display', serif" },
  { name: "Cormorant Garamond", css: "Cormorant+Garamond:wght@400;600;700", family: "'Cormorant Garamond', serif" },
  { name: "EB Garamond", css: "EB+Garamond:wght@400;600;700", family: "'EB Garamond', serif" },
  { name: "Lora", css: "Lora:wght@400;600;700", family: "'Lora', serif" },
  { name: "Spectral", css: "Spectral:wght@400;600;700", family: "'Spectral', serif" },
  // Cute / playful / hand
  { name: "Caveat", css: "Caveat:wght@400;600;700", family: "'Caveat', cursive" },
  { name: "Patrick Hand", css: "Patrick+Hand", family: "'Patrick Hand', cursive" },
  { name: "Fredoka", css: "Fredoka:wght@400;500;600", family: "'Fredoka', sans-serif" },
  { name: "Nunito", css: "Nunito:wght@400;600;700", family: "'Nunito', sans-serif" },
  { name: "Quicksand", css: "Quicksand:wght@400;600;700", family: "'Quicksand', sans-serif" },
  { name: "Dancing Script", css: "Dancing+Script:wght@400;600;700", family: "'Dancing Script', cursive" },
  { name: "Shadows Into Light", css: "Shadows+Into+Light", family: "'Shadows Into Light', cursive" },
  { name: "Indie Flower", css: "Indie+Flower", family: "'Indie Flower', cursive" },
  { name: "Caveat Brush", css: "Caveat+Brush", family: "'Caveat Brush', cursive" },
  { name: "Gloock", css: "Gloock", family: "'Gloock', serif" },
  // Mono
  { name: "Space Mono", css: "Space+Mono:wght@400;700", family: "'Space Mono', monospace" },
  { name: "JetBrains Mono", css: "JetBrains+Mono:wght@400;600;700", family: "'JetBrains Mono', monospace" },
];

const findFont = (name) => FONT_LIBRARY.find((f) => f.name === name) || FONT_LIBRARY[0];

// Inject a single <link> per non-system font we need.
function ensureFontLoaded(fontName) {
  const f = findFont(fontName);
  if (!f || f.system || !f.css) return;
  const id = `dyn-font-${f.css}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${f.css}&display=swap`;
  document.head.appendChild(link);
}

// Apply CSS variables so the entire site picks them up.
export function applyFonts(fonts) {
  if (!fonts) return;
  const root = document.documentElement;
  const display = findFont(fonts.display);
  const body = findFont(fonts.body);
  const cute = findFont(fonts.cute);
  const hand = findFont(fonts.hand);
  [display, body, cute, hand].forEach((f) => ensureFontLoaded(f.name));
  root.style.setProperty("--font-display", display.family);
  root.style.setProperty("--font-body", body.family);
  root.style.setProperty("--font-cute", cute.family);
  root.style.setProperty("--font-hand", hand.family);
}

const ROLES = [
  { key: "display", label: "Big titles & nav (display)", desc: "Used for HAPPY BIRTHDAY, section titles, nav. Try bold sans/serifs." },
  { key: "body",    label: "Body text",                   desc: "Default text across the page." },
  { key: "cute",    label: "Cute accent",                 desc: "Used for eyebrows & playful labels. Try hand fonts." },
  { key: "hand",    label: "Handwriting (letter)",        desc: "Used for the letter & descriptions." },
];

export default function FontSettings({ open, onClose }) {
  const { content, save } = useEdit();
  const [draft, setDraft] = useState({});

  useEffect(() => {
    if (open && content?.fonts) setDraft({ ...content.fonts });
  }, [open, content]);

  const preview = useMemo(() => ({
    display: findFont(draft.display).family,
    body: findFont(draft.body).family,
    cute: findFont(draft.cute).family,
    hand: findFont(draft.hand).family,
  }), [draft]);

  // live-preview fonts as user changes selection
  useEffect(() => {
    if (open && draft.display) applyFonts(draft);
  }, [draft, open]);

  if (!open) return null;

  const onPick = (role, name) => setDraft({ ...draft, [role]: name });

  const onSave = async () => {
    try {
      await save({ fonts: draft });
      toast.success("fonts saved");
      onClose();
    } catch {
      toast.error("couldn't save");
    }
  };

  const onCancel = () => {
    // revert preview
    applyFonts(content.fonts);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[color:var(--ink)]/40 flex items-center justify-center p-4" data-testid="font-settings">
      <div className="paper p-6 max-w-3xl w-full max-h-[88vh] overflow-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-helv text-2xl">site fonts</h3>
          <button onClick={onCancel} className="font-helv text-xl">×</button>
        </div>
        <div className="font-hand text-sm text-[color:var(--ink)]/70 mb-4">
          live preview — every change shows on the page behind this panel. click save to persist.
        </div>
        <div className="space-y-5">
          {ROLES.map((role) => (
            <div key={role.key} className="border border-[color:var(--ink)] rounded-lg p-3">
              <div className="flex justify-between items-baseline">
                <div>
                  <div className="font-helv text-sm uppercase tracking-widest">{role.label}</div>
                  <div className="font-hand text-xs text-[color:var(--ink)]/60">{role.desc}</div>
                </div>
                <div className="text-2xl truncate max-w-[55%]"
                  style={{ fontFamily: preview[role.key] }}
                  data-testid={`font-preview-${role.key}`}>
                  {role.key === "display" ? "HAPPY BIRTHDAY" :
                   role.key === "cute" ? "happy birthday luna" :
                   role.key === "hand" ? "with all my love" :
                   "the quick brown fox"}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {FONT_LIBRARY.map((f) => (
                  <button
                    key={f.name}
                    onClick={() => onPick(role.key, f.name)}
                    data-testid={`font-pick-${role.key}-${f.name.replace(/\s+/g, "-")}`}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                      draft[role.key] === f.name
                        ? "bg-[color:var(--ink)] text-[color:var(--cream)] border-[color:var(--ink)]"
                        : "bg-[color:var(--paper)] border-[color:var(--sage-300)] hover:bg-[color:var(--sage-100)]"
                    }`}
                    style={{ fontFamily: f.family }}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-3 justify-end">
          <button onClick={onCancel} className="px-4 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">cancel</button>
          <button onClick={onSave} data-testid="fonts-save-btn"
            className="px-4 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">save fonts</button>
        </div>
      </div>
    </div>
  );
}
