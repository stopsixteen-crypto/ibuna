import React, { useMemo, useState } from "react";
import { useEdit } from "./EditContext";
import { uploadFile, fileUrl } from "./api";
import { toast } from "sonner";
import { Heart, Sparkle } from "./CuteSvgs";
import EditableText from "./EditableText";
import Lightbox from "./Lightbox";

const uid = () => Math.random().toString(36).slice(2, 10);

export default function PhotoStrips() {
  const { content, editMode, passcode, save } = useEdit();
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(-1);

  // Flatten every photo across every strip into a single ordered list for the lightbox.
  const flatPhotos = useMemo(() => {
    if (!content?.photo_strips) return [];
    const out = [];
    content.photo_strips.forEach((strip) => {
      (strip.image_ids || []).forEach((id) => {
        out.push({ id, stripCaption: strip.caption });
      });
    });
    return out;
  }, [content?.photo_strips]);

  const openAtPhoto = (photoId) => {
    const i = flatPhotos.findIndex((p) => p.id === photoId);
    if (i >= 0) setLightboxIdx(i);
  };

  if (!content) return null;

  const start = () => {
    setList(JSON.parse(JSON.stringify(content.photo_strips || [])));
    setEditing(true);
  };

  const onUpload = async (stripIdx, file) => {
    if (!file) return;
    try {
      const id = await uploadFile(file, passcode);
      const next = [...list];
      next[stripIdx] = { ...next[stripIdx], image_ids: [...(next[stripIdx].image_ids || []), id] };
      setList(next);
    } catch { toast.error("upload failed"); }
  };

  const removeImg = (stripIdx, imgIdx) => {
    const next = [...list];
    next[stripIdx] = { ...next[stripIdx], image_ids: next[stripIdx].image_ids.filter((_, i) => i !== imgIdx) };
    setList(next);
  };

  const onSave = async () => {
    try { await save({ photo_strips: list }); toast.success("photos saved"); setEditing(false); }
    catch { toast.error("couldn't save"); }
  };

  const renderStrip = (strip, idx) => {
    const imgs = strip.image_ids || [];
    return (
      <div key={strip.id} data-testid={`photo-strip-${strip.id}`}
        className="paper p-3 inline-block"
        style={{ transform: `rotate(${idx % 2 === 0 ? -2 : 2}deg)`, background: "#161613" }}>
        <div className="bg-[color:var(--ink)] p-2 flex flex-col gap-2">
          {[0, 1, 2, 3].map((i) => {
            const imgId = imgs[i];
            return (
              <button
                key={i}
                type="button"
                disabled={!imgId}
                onClick={() => imgId && openAtPhoto(imgId)}
                data-testid={`strip-thumb-${strip.id}-${i}`}
                className={`w-44 h-32 bg-[color:var(--sage-100)] border border-[color:var(--cream)] overflow-hidden relative block ${imgId ? "cursor-zoom-in hover:brightness-110 transition" : ""}`}
              >
                {imgId
                  ? <img src={fileUrl(imgId)} alt="" className="w-full h-full object-cover" draggable={false} />
                  : <div className="w-full h-full flex items-center justify-center font-cute text-[color:var(--sage-700)] text-sm">photo slot {i + 1}</div>}
              </button>
            );
          })}
        </div>
        <div className="text-center font-cute text-xl mt-2" style={{ color: "#fbfaf3" }}>{strip.caption || "us"}</div>
      </div>
    );
  };

  return (
    <section id="photos" data-testid="photos-section" className="px-6 py-20 md:py-28">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-12">
          <div className="flex items-end gap-3">
            <div>
              <EditableText pathKey="photos.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
              <EditableText pathKey="photos.title" as="h2" className="font-helv text-4xl md:text-5xl mt-1 tracking-tight" />
            </div>
            <Heart size={28} className="bob" color="#7a925b" />
            <Sparkle size={18} className="bob" />
          </div>
          {editMode && !editing && (
            <button data-testid="photos-edit-btn" onClick={start}
              className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">edit photos</button>
          )}
        </div>

        {!editing ? (
          <div className="flex flex-wrap gap-8 justify-center" data-testid="photos-grid">
            {(content.photo_strips || []).map((s, i) => renderStrip(s, i))}
          </div>
        ) : (
          <div className="space-y-6">
            {list.map((s, i) => (
              <div key={s.id} className="paper p-4">
                <div className="flex items-center gap-3 mb-3">
                  <input placeholder="caption" value={s.caption}
                    onChange={(e) => { const n=[...list]; n[i]={...n[i], caption:e.target.value}; setList(n); }}
                    className="bg-transparent border-b border-[color:var(--ink)] py-2 font-cute text-xl outline-none flex-1"
                    data-testid={`strip-caption-${i}`} />
                  <label>
                    <span className="px-3 py-1.5 rounded-full border border-[color:var(--ink)] font-helv text-xs cursor-pointer inline-block">+ add photo</span>
                    <input type="file" accept="image/*" className="hidden"
                      onChange={(e) => onUpload(i, e.target.files?.[0])}
                      data-testid={`strip-upload-${i}`} />
                  </label>
                  <button onClick={() => setList(list.filter((_, idx) => idx !== i))}
                    className="px-3 py-1 rounded-full border border-[color:var(--ink)] text-sm"
                    data-testid={`strip-remove-${i}`}>remove strip</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(s.image_ids || []).map((id, j) => (
                    <div key={id + j} className="relative w-24 h-24 border border-[color:var(--ink)]">
                      <img src={fileUrl(id)} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => removeImg(i, j)}
                        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] text-xs">×</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setList([...list, { id: uid(), caption: "", image_ids: [] }])}
                className="px-5 py-2 rounded-full border-2 border-[color:var(--ink)] font-helv text-sm"
                data-testid="strip-add-btn">+ add strip</button>
              <button onClick={onSave} className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm"
                data-testid="strip-save-btn">save</button>
              <button onClick={() => setEditing(false)} className="px-5 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm"
                data-testid="strip-cancel-btn">cancel</button>
            </div>
          </div>
        )}
      </div>
      {lightboxIdx >= 0 && (
        <Lightbox
          photos={flatPhotos}
          index={lightboxIdx}
          onChange={setLightboxIdx}
          onClose={() => setLightboxIdx(-1)}
        />
      )}
    </section>
  );
}
