import React, { useState } from "react";
import { useEdit } from "./EditContext";
import { toast } from "sonner";

export default function EditBar({ onOpenFonts }) {
  const { editMode, setEditMode, passcode, login, logout } = useEdit();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const tryLogin = async () => {
    setBusy(true);
    const ok = await login(code);
    setBusy(false);
    if (ok) { setOpen(false); setCode(""); toast.success("edit mode unlocked 🌿"); }
    else toast.error("wrong passcode");
  };

  return (
    <>
      {/* Floating edit toggle */}
      <button
        data-testid="edit-fab"
        onClick={() => {
          if (passcode) setEditMode(!editMode);
          else setOpen(true);
        }}
        className="fixed bottom-24 right-5 z-40 px-4 py-3 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm shadow-[4px_4px_0_rgba(0,0,0,0.6)] hover:-translate-y-1 transition-transform"
      >
        {passcode ? (editMode ? "✓ editing — turn off" : "✎ edit mode") : "✎ edit (passcode)"}
      </button>

      {editMode && passcode && (
        <>
          <button data-testid="edit-logout"
            onClick={() => logout()}
            className="fixed bottom-24 right-44 z-40 px-3 py-2 rounded-full border border-[color:var(--ink)] bg-[color:var(--cream)] font-helv text-xs">
            lock
          </button>
          {onOpenFonts && (
            <button data-testid="edit-fonts-fab"
              onClick={onOpenFonts}
              className="fixed bottom-24 right-64 z-40 px-3 py-2 rounded-full border border-[color:var(--ink)] bg-[color:var(--cream)] font-helv text-xs">
              fonts
            </button>
          )}
        </>
      )}

      {/* Passcode modal */}
      {open && (
        <div className="fixed inset-0 z-50 bg-[color:var(--ink)]/40 flex items-center justify-center p-4"
          data-testid="passcode-modal">
          <div className="paper p-6 w-full max-w-sm">
            <h3 className="font-helv text-2xl">enter the secret passcode</h3>
            <p className="font-hand text-base mt-1 text-[color:var(--ink)]/70">
              only ibrahim has this. default: <span className="font-helv">ibrahimluna</span>
            </p>
            <input
              type="password"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && tryLogin()}
              data-testid="passcode-input"
              className="mt-4 w-full bg-transparent border-b border-[color:var(--ink)] py-2 font-helv text-lg outline-none"
              placeholder="passcode"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setOpen(false)} className="px-4 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">cancel</button>
              <button onClick={tryLogin} disabled={busy} data-testid="passcode-submit"
                className="px-4 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm disabled:opacity-50">
                {busy ? "..." : "unlock"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
