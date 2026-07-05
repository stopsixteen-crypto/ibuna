import React, { useState } from "react";
import { useEdit } from "./EditContext";
import { uploadFile, fileUrl } from "./api";
import { toast } from "sonner";
import EditableText from "./EditableText";

const uid = () => Math.random().toString(36).slice(2, 10);

const Bow = ({ size = 62 }) => (
  <svg viewBox="0 0 80 60" width={size} height={size * (60 / 80)} aria-hidden>
    {/* left loop */}
    <path
      d="M40 30 C24 12, 6 12, 8 28 C10 42, 26 40, 40 30 Z"
      fill="#161613" stroke="#161613" strokeWidth="1"
    />
    {/* right loop */}
    <path
      d="M40 30 C56 12, 74 12, 72 28 C70 42, 54 40, 40 30 Z"
      fill="#161613" stroke="#161613" strokeWidth="1"
    />
    {/* left highlight */}
    <path d="M20 20 C14 22, 12 30, 18 32" stroke="#3a3a35" strokeWidth="1.2" fill="none" opacity="0.9" />
    <path d="M60 20 C66 22, 68 30, 62 32" stroke="#3a3a35" strokeWidth="1.2" fill="none" opacity="0.9" />
    {/* knot */}
    <ellipse cx="40" cy="30" rx="7" ry="9" fill="#0d0d0b" stroke="#161613" strokeWidth="1" />
    <ellipse cx="40" cy="28" rx="2" ry="3" fill="#2a2a25" />
    {/* tails */}
    <path d="M36 38 L28 58 L34 52 Z" fill="#161613" />
    <path d="M44 38 L52 58 L46 52 Z" fill="#161613" />
  </svg>
);

export default function Gifts() {
  const { content, editMode, passcode, save } = useEdit();
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState([]);
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const [unwrapped, setUnwrapped] = useState(new Set()); // ids that have been opened
  const [openingId, setOpeningId] = useState(null);      // id currently animating

  if (!content) return null;

  const start = () => {
    setList(JSON.parse(JSON.stringify(content.gifts || [])));
    setEditing(true);
  };

  const onUpload = async (i, file) => {
    if (!file) return;
    setUploadingIdx(i);
    try {
      const id = await uploadFile(file, passcode);
      const next = [...list]; next[i] = { ...next[i], image_id: id }; setList(next);
    } catch { toast.error("upload failed"); }
    setUploadingIdx(-1);
  };

  const onSave = async () => {
    try { await save({ gifts: list }); toast.success("gifts saved"); setEditing(false); }
    catch { toast.error("couldn't save"); }
  };

  const openGift = (id) => {
    if (unwrapped.has(id) || openingId === id) return;
    setOpeningId(id);
    setTimeout(() => {
      setUnwrapped((prev) => new Set(prev).add(id));
      setOpeningId(null);
    }, 720);
  };

  const rewrap = (id) => {
    setUnwrapped((prev) => { const s = new Set(prev); s.delete(id); return s; });
  };

  return (
    <section id="gifts" data-testid="gifts-section" className="px-6 py-20 md:py-28 bg-[color:var(--sage-50)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <EditableText pathKey="gifts.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
            <EditableText pathKey="gifts.title" as="h2" className="font-helv text-4xl md:text-5xl mt-1 tracking-tight" />
          </div>
          {editMode && !editing && (
            <button data-testid="gifts-edit-btn" onClick={start}
              className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">edit gifts</button>
          )}
        </div>

        {!editing ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="gifts-grid">
            {(content.gifts || []).map((g) => {
              const isWrapped = !!g.wrapped;
              const isOpen = unwrapped.has(g.id);
              const isOpening = openingId === g.id;
              const showWrap = isWrapped && !isOpen;
              return (
                <div key={g.id} className={`paper p-4 relative ${showWrap ? "overflow-hidden" : ""}`} data-testid={`gift-${g.id}`}>
                  {/* Contents */}
                  <div className={`aspect-square bg-[color:var(--sage-100)] rounded-lg overflow-hidden border border-[color:var(--ink)] flex items-center justify-center ${isOpen && isWrapped ? "gift-reveal" : ""}`}>
                    {g.image_id ? (
                      <img src={fileUrl(g.image_id)} alt={g.title} className="w-full h-full object-cover" />
                    ) : (
                      <EditableText pathKey="gifts.placeholder" as="div" className="font-cute text-2xl text-[color:var(--sage-700)] text-center px-6" />
                    )}
                  </div>
                  <div className={`mt-4 ${isOpen && isWrapped ? "gift-reveal" : ""}`}>
                    <div className="font-helv text-xl">{g.title || "—"}</div>
                    <div className="font-hand text-base text-[color:var(--ink)]/70 mt-1">{g.description}</div>
                  </div>

                  {/* Wrap overlay covers the ENTIRE card (image + title + description) */}
                  {showWrap && (
                    <button
                      type="button"
                      onClick={() => openGift(g.id)}
                      data-testid={`gift-wrap-${g.id}`}
                      aria-label="Unwrap gift"
                      className="absolute inset-0 focus:outline-none rounded-[18px] overflow-hidden"
                      style={{ perspective: 900 }}
                    >
                      <div className={`gift-wrap ${isOpening ? "opening" : "gift-wrap-idle"}`}>
                        <span className="gift-wrap-shine" />
                        <span className="gift-wrap-bow"><Bow size={110} /></span>
                        <span className="gift-wrap-hint">tap to unwrap ✿</span>
                      </div>
                    </button>
                  )}

                  {/* Re-wrap button once opened */}
                  {isWrapped && isOpen && (
                    <button
                      onClick={() => rewrap(g.id)}
                      data-testid={`gift-rewrap-${g.id}`}
                      className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-[color:var(--ink)]/85 text-[color:var(--cream)] text-[10px] font-helv uppercase tracking-widest hover:bg-[color:var(--ink)]"
                    >
                      wrap again
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((g, i) => (
              <div key={g.id} className="paper p-4 grid md:grid-cols-[140px_1fr_auto] gap-4 items-start">
                <div className="aspect-square bg-[color:var(--sage-100)] rounded-lg overflow-hidden border border-[color:var(--ink)] flex items-center justify-center">
                  {g.image_id
                    ? <img src={fileUrl(g.image_id)} alt="" className="w-full h-full object-cover" />
                    : <div className="text-xs font-hand p-2 text-center">no image yet</div>}
                </div>
                <div className="space-y-2">
                  <input placeholder="title" value={g.title}
                    onChange={(e) => { const n=[...list]; n[i]={...n[i], title:e.target.value}; setList(n); }}
                    className="bg-transparent border-b border-[color:var(--ink)] py-2 font-helv outline-none w-full"
                    data-testid={`gift-title-${i}`} />
                  <textarea placeholder="description" value={g.description} rows={3}
                    onChange={(e) => { const n=[...list]; n[i]={...n[i], description:e.target.value}; setList(n); }}
                    className="bg-transparent border border-[color:var(--ink)] rounded p-2 font-hand outline-none w-full"
                    data-testid={`gift-desc-${i}`} />
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-block">
                      <span className="px-3 py-1.5 rounded-full border border-[color:var(--ink)] font-helv text-xs cursor-pointer inline-block">
                        {uploadingIdx === i ? "uploading..." : "upload image"}
                      </span>
                      <input type="file" accept="image/*" className="hidden"
                        onChange={(e) => onUpload(i, e.target.files?.[0])}
                        data-testid={`gift-upload-${i}`} />
                    </label>
                    <label className="inline-flex items-center gap-2 font-hand text-sm cursor-pointer select-none">
                      <input type="checkbox"
                        checked={!!g.wrapped}
                        onChange={(e) => { const n=[...list]; n[i]={...n[i], wrapped:e.target.checked}; setList(n); }}
                        data-testid={`gift-wrapped-${i}`}
                        className="w-4 h-4 accent-[color:var(--sage-500)]" />
                      wrapped (hide until clicked)
                    </label>
                  </div>
                </div>
                <button onClick={() => setList(list.filter((_, idx) => idx !== i))}
                  data-testid={`gift-remove-${i}`}
                  className="text-sm px-3 py-1 rounded-full border border-[color:var(--ink)]">remove</button>
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setList([...list, { id: uid(), title: "", description: "", image_id: null, wrapped: false }])}
                data-testid="gifts-add-btn"
                className="px-5 py-2 rounded-full border-2 border-[color:var(--ink)] font-helv text-sm">+ add gift</button>
              <button onClick={onSave} data-testid="gifts-save-btn"
                className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">save</button>
              <button onClick={() => setEditing(false)} data-testid="gifts-cancel-btn"
                className="px-5 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">cancel</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
