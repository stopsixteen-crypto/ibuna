import React, { useState } from "react";
import { useEdit } from "./EditContext";
import { Balloon, Lily, Heart, Sparkle } from "./CuteSvgs";
import { toast } from "sonner";
import EditableText from "./EditableText";
import Sticker from "./Sticker";

export default function Letter() {
  const { content, editMode, save } = useEdit();
  const [draftText, setDraftText] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!content) return null;

  const startEdit = () => {
    setDraftText(content.letter_text);
    setEditing(true);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      await save({ letter_text: draftText });
      setEditing(false);
      toast.success("letter saved 💌");
    } catch {
      toast.error("couldn't save — check your passcode");
    } finally { setSaving(false); }
  };

  return (
    <section id="letter" data-testid="letter-section" className="relative px-6 py-20 md:py-28 bg-[color:var(--sage-50)]">
      {/* side stickers */}
      <div className="hidden md:block">
        <Sticker slotId="letter.balloon.tl" defaultSize={60} animation="float-slow"
          style={{ top: "8%", left: "4%" }}
          render={(s) => <Balloon size={s} color="#161613" />} />
        <Sticker slotId="letter.balloon.l" defaultSize={50} animation="float-fast"
          style={{ top: "18%", left: "10%" }}
          render={(s) => <Balloon size={s} color="#b6c79a" />} />
        <Sticker slotId="letter.lily.bl" defaultSize={90} animation="float-med"
          style={{ bottom: "8%", left: "6%" }}
          render={(s) => <Lily size={s} />} />
        <Sticker slotId="letter.heart.tr" defaultSize={36} animation="bob"
          style={{ top: "12%", right: "8%" }}
          render={(s) => <Heart size={s} color="#161613" />} />
        <Sticker slotId="letter.sparkle.br" defaultSize={22} animation="bob"
          style={{ bottom: "14%", right: "12%" }}
          render={(s) => <Sparkle size={s} />} />
        <Sticker slotId="letter.lily.r" defaultSize={70} animation="float-slow"
          style={{ top: "30%", right: "4%" }}
          render={(s) => <Lily size={s} />} />
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <EditableText pathKey="letter.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
          <EditableText pathKey="letter.title" as="h2" className="font-helv text-4xl md:text-5xl mt-1 tracking-tight" />
        </div>

        <div className="paper relative p-8 md:p-12 mx-auto" data-testid="letter-paper">
          <div className="tape" />
          {!editing ? (
            <>
              <pre data-testid="letter-text" className="font-hand text-lg md:text-xl whitespace-pre-wrap leading-relaxed">
{content.letter_text}
              </pre>
              {editMode && (
                <button
                  data-testid="letter-edit-btn"
                  onClick={startEdit}
                  className="mt-6 px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm"
                >
                  edit letter
                </button>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="font-hand text-sm text-[color:var(--ink)]/60">
                tip: edit the title inline (click it above). this editor is just for the letter body.
              </div>
              <textarea
                data-testid="letter-text-input"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                rows={12}
                className="w-full bg-transparent border border-[color:var(--ink)] rounded-lg p-3 font-hand text-lg outline-none focus:ring-2 focus:ring-[color:var(--sage-400)]"
              />
              <div className="flex gap-3">
                <button
                  data-testid="letter-save-btn"
                  disabled={saving}
                  onClick={onSave}
                  className="px-5 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm disabled:opacity-50"
                >
                  {saving ? "saving..." : "save"}
                </button>
                <button
                  data-testid="letter-cancel-btn"
                  onClick={() => setEditing(false)}
                  className="px-5 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm"
                >
                  cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <EditableText pathKey="letter.signature" as="div" className="font-cute text-xl text-right mt-6 text-[color:var(--sage-700)]" />
      </div>
    </section>
  );
}
