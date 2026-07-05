import React, { useState } from "react";
import { useEdit } from "./EditContext";
import { toast } from "sonner";
import EditableText from "./EditableText";

const uid = () => Math.random().toString(36).slice(2, 10);

export default function Coupons() {
  const { content, editMode, save } = useEdit();
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState([]);

  if (!content) return null;

  const start = () => {
    setList(JSON.parse(JSON.stringify(content.coupons || [])));
    setEditing(true);
  };

  const update = (i, key, val) => {
    const next = [...list]; next[i] = { ...next[i], [key]: val }; setList(next);
  };
  const remove = (i) => setList(list.filter((_, idx) => idx !== i));
  const add = () => setList([...list, { id: uid(), title: "", description: "", emoji: "🎟️" }]);

  const onSave = async () => {
    try {
      await save({ coupons: list });
      toast.success("coupons saved");
      setEditing(false);
    } catch { toast.error("couldn't save"); }
  };

  return (
    <section id="coupons" data-testid="coupons-section" className="px-6 py-20 md:py-28">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <EditableText pathKey="coupons.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
            <EditableText pathKey="coupons.title" as="h2" className="font-helv text-4xl md:text-5xl mt-1 tracking-tight" />
          </div>
          {editMode && !editing && (
            <button data-testid="coupons-edit-btn" onClick={start}
              className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">
              edit coupons
            </button>
          )}
        </div>

        {!editing ? (
          <div className="grid sm:grid-cols-2 gap-5" data-testid="coupons-grid">
            {(content.coupons || []).map((c) => (
              <div key={c.id} className="coupon p-6 flex items-start gap-4" data-testid={`coupon-${c.id}`}>
                <div className="text-4xl">{c.emoji || "🎟️"}</div>
                <div className="flex-1">
                  <div className="font-helv text-xl uppercase tracking-wide">{c.title || "—"}</div>
                  <div className="font-hand text-lg text-[color:var(--ink)]/75 mt-1">{c.description}</div>
                </div>
                <div className="font-cute text-xs rotate-12 border border-[color:var(--ink)] px-2 py-1 rounded">
                  <EditableText pathKey="coupons.badge" as="span" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((c, i) => (
              <div key={c.id} className="paper p-4 grid md:grid-cols-[80px_1fr_2fr_auto] gap-3 items-center">
                <input value={c.emoji} onChange={(e) => update(i, "emoji", e.target.value)}
                  className="text-3xl text-center bg-transparent border border-[color:var(--ink)] rounded p-2"
                  data-testid={`coupon-emoji-${i}`} />
                <input placeholder="title" value={c.title} onChange={(e) => update(i, "title", e.target.value)}
                  className="bg-transparent border-b border-[color:var(--ink)] py-2 font-helv outline-none"
                  data-testid={`coupon-title-${i}`} />
                <input placeholder="description" value={c.description} onChange={(e) => update(i, "description", e.target.value)}
                  className="bg-transparent border-b border-[color:var(--ink)] py-2 font-hand outline-none"
                  data-testid={`coupon-desc-${i}`} />
                <button onClick={() => remove(i)} data-testid={`coupon-remove-${i}`}
                  className="text-sm px-3 py-1 rounded-full border border-[color:var(--ink)]">remove</button>
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={add} data-testid="coupons-add-btn"
                className="px-5 py-2 rounded-full border-2 border-[color:var(--ink)] font-helv text-sm">+ add coupon</button>
              <button onClick={onSave} data-testid="coupons-save-btn"
                className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">save</button>
              <button onClick={() => setEditing(false)} data-testid="coupons-cancel-btn"
                className="px-5 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">cancel</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
