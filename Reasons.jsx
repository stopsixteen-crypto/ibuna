import React, { useState } from "react";
import { useEdit } from "./EditContext";
import { toast } from "sonner";
import { Heart } from "./CuteSvgs";
import EditableText from "./EditableText";

export default function Reasons() {
  const { content, editMode, save } = useEdit();
  const [editing, setEditing] = useState(false);
  const [list, setList] = useState([]);

  if (!content) return null;
  const reasons = content.reasons || [];

  const start = () => { setList([...reasons]); setEditing(true); };

  const onSave = async () => {
    try { await save({ reasons: list }); toast.success("reasons saved"); setEditing(false); }
    catch { toast.error("couldn't save"); }
  };

  return (
    <section id="reasons" data-testid="reasons-section" className="px-6 py-20 md:py-28 bg-[color:var(--sage-100)]">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <EditableText pathKey="reasons.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
          <h2 className="font-helv text-4xl md:text-5xl mt-1 tracking-tight">
            <EditableText pathKey="reasons.title_number" as="span" className="font-cute text-6xl md:text-7xl" />{" "}
            <EditableText pathKey="reasons.title_suffix" as="span" />
          </h2>
          {editMode && !editing && (
            <button onClick={start} data-testid="reasons-edit-btn"
              className="mt-4 px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">edit reasons</button>
          )}
        </div>

        {!editing ? (
          <ol className="grid sm:grid-cols-2 gap-4" data-testid="reasons-list">
            {reasons.map((r, i) => (
              <li key={i} className="paper p-5 flex gap-4 items-start" data-testid={`reason-${i}`}>
                <div className="font-helv text-3xl shrink-0 text-[color:var(--sage-600)]">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="flex-1">
                  <div className="font-hand text-lg leading-snug">{r}</div>
                </div>
                <Heart size={18} color="#7a925b" className="bob" />
              </li>
            ))}
          </ol>
        ) : (
          <div className="space-y-3">
            {list.map((r, i) => (
              <div key={i} className="flex gap-3 items-center paper p-3">
                <span className="font-helv text-xl w-8 text-center">{String(i + 1).padStart(2, "0")}</span>
                <input value={r} onChange={(e) => { const n=[...list]; n[i]=e.target.value; setList(n); }}
                  className="flex-1 bg-transparent border-b border-[color:var(--ink)] py-2 font-hand outline-none"
                  data-testid={`reason-input-${i}`} />
                <button onClick={() => setList(list.filter((_, idx) => idx !== i))}
                  className="px-3 py-1 rounded-full border border-[color:var(--ink)] text-xs">−</button>
              </div>
            ))}
            <div className="flex gap-3">
              <button onClick={() => setList([...list, ""])} data-testid="reasons-add-btn"
                className="px-5 py-2 rounded-full border-2 border-[color:var(--ink)] font-helv text-sm">+ add reason</button>
              <button onClick={onSave} data-testid="reasons-save-btn"
                className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">save</button>
              <button onClick={() => setEditing(false)}
                className="px-5 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">cancel</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
