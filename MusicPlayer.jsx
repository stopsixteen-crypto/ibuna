import React, { useEffect, useRef, useState } from "react";
import { useEdit } from "./EditContext";
import { uploadFile, fileUrl } from "./api";
import { toast } from "sonner";
import EditableText from "./EditableText";

const uid = () => Math.random().toString(36).slice(2, 10);

export default function MusicPlayer() {
  const { content, editMode, passcode, save } = useEdit();
  const audioRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState([]);

  const tracks = content?.music_tracks || [];
  const current = tracks[idx];
  const src = current ? (current.file_id ? fileUrl(current.file_id) : current.url) : null;

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    if (src) { a.load(); if (playing) a.play().catch(() => setPlaying(false)); }
  }, [src]); // eslint-disable-line

  if (!content) return null;

  const toggle = () => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (a.paused) { a.play().then(() => setPlaying(true)).catch(() => toast.error("tap to enable audio")); }
    else { a.pause(); setPlaying(false); }
  };

  const next = () => setIdx((tracks.length ? (idx + 1) % tracks.length : 0));
  const prev = () => setIdx((tracks.length ? (idx - 1 + tracks.length) % tracks.length : 0));

  const startEdit = () => { setList(JSON.parse(JSON.stringify(tracks))); setEditing(true); };

  const onUpload = async (i, file) => {
    if (!file) return;
    try {
      const id = await uploadFile(file, passcode);
      const next = [...list]; next[i] = { ...next[i], file_id: id, url: null }; setList(next);
      toast.success("audio uploaded ✓");
    } catch (e) {
      const detail = e?.response?.data?.detail || e?.message || "upload failed";
      toast.error(`upload failed: ${detail}`);
    }
  };

  const onSave = async () => {
    try { await save({ music_tracks: list }); toast.success("music saved"); setEditing(false); }
    catch { toast.error("couldn't save"); }
  };

  return (
    <>
      {/* Floating player */}
      <div className="fixed bottom-5 left-5 z-40 paper-sage px-4 py-3 flex items-center gap-3 max-w-[88vw]"
        data-testid="music-player">
        <button onClick={prev} aria-label="previous" data-testid="music-prev"
          className="w-8 h-8 rounded-full border border-[color:var(--ink)] font-helv text-sm">‹</button>
        <button onClick={toggle} aria-label="play"
          data-testid="music-toggle"
          className="w-10 h-10 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv">
          {playing ? "❚❚" : "▶"}
        </button>
        <button onClick={next} aria-label="next" data-testid="music-next"
          className="w-8 h-8 rounded-full border border-[color:var(--ink)] font-helv text-sm">›</button>
        <div className="min-w-0">
          <EditableText pathKey="music.eyebrow" as="div" className="font-cute text-base text-[color:var(--sage-700)] leading-none" />
          <div className="font-helv text-sm truncate max-w-[180px]" data-testid="music-name">
            {current?.name || <EditableText pathKey="music.placeholder" as="span" />}
          </div>
        </div>
        {editMode && (
          <button onClick={startEdit} data-testid="music-edit-btn"
            className="ml-2 px-3 py-1 rounded-full border border-[color:var(--ink)] font-helv text-xs">edit</button>
        )}
        <audio ref={audioRef} src={src || undefined} loop preload="auto" onEnded={next}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          data-testid="music-audio" />
      </div>

      {/* Edit modal-ish drawer */}
      {editing && (
        <div className="fixed inset-0 bg-[color:var(--ink)]/40 z-50 flex items-center justify-center p-4"
          data-testid="music-editor">
          <div className="paper p-6 max-w-2xl w-full max-h-[85vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-helv text-2xl">edit music</h3>
              <button onClick={() => setEditing(false)} className="font-helv">×</button>
            </div>
            <div className="space-y-3">
              {list.map((t, i) => (
                <div key={t.id || i} className="border border-[color:var(--ink)] rounded-lg p-3 space-y-2">
                  <input value={t.name} placeholder="track name"
                    onChange={(e) => { const n=[...list]; n[i]={...n[i], name:e.target.value}; setList(n); }}
                    className="w-full bg-transparent border-b border-[color:var(--ink)] py-2 font-helv outline-none"
                    data-testid={`music-name-${i}`} />
                  <input value={t.url || ""} placeholder="OR paste a direct audio url (.mp3, .m4a, .ogg)"
                    onChange={(e) => { const n=[...list]; n[i]={...n[i], url:e.target.value, file_id:null}; setList(n); }}
                    className="w-full bg-transparent border-b border-[color:var(--ink)] py-2 font-hand outline-none"
                    data-testid={`music-url-${i}`} />
                  <div className="flex flex-wrap gap-3 items-center text-sm">
                    <label className="cursor-pointer">
                      <span className="px-3 py-1.5 rounded-full border border-[color:var(--ink)] font-helv text-xs inline-block">
                        {t.file_id ? "replace file" : "upload audio file"}
                      </span>
                      <input type="file" accept="audio/*" className="hidden"
                        onChange={(e) => onUpload(i, e.target.files?.[0])}
                        data-testid={`music-upload-${i}`} />
                    </label>
                    {t.file_id && <span className="font-hand text-[color:var(--sage-700)]">file: ✓</span>}
                    <button onClick={() => setList(list.filter((_, idx) => idx !== i))}
                      className="ml-auto px-3 py-1 rounded-full border border-[color:var(--ink)] text-xs">remove</button>
                  </div>
                </div>
              ))}
              <div className="flex gap-3">
                <button onClick={() => setList([...list, { id: uid(), name: "new track", url: "", file_id: null }])}
                  data-testid="music-add-btn"
                  className="px-5 py-2 rounded-full border-2 border-[color:var(--ink)] font-helv text-sm">+ add track</button>
                <button onClick={onSave} data-testid="music-save-btn"
                  className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">save</button>
              </div>
              <div className="font-hand text-sm text-[color:var(--ink)]/70 pt-2">
                upload your own audio file (mp3/m4a/ogg) of "retroville — pierre bourne" and any other songs you want. they'll loop in order.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
