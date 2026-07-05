import React, { useMemo, useState } from "react";
import { useEdit } from "./EditContext";
import { toast } from "sonner";
import EditableText from "./EditableText";

const GRID = 12;
const DIRS = [
  [1, 0], [0, 1], [1, 1], [-1, 1],
  [-1, 0], [0, -1], [-1, -1], [1, -1],
];
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function buildGrid(words) {
  const n = GRID;
  const grid = Array.from({ length: n }, () => Array(n).fill(""));
  const placements = []; // {word, cells: [[r,c],...]}

  const cleanWords = words
    .map((w) => (w || "").toUpperCase().replace(/[^A-Z]/g, ""))
    .filter((w) => w.length >= 2 && w.length <= n);

  for (const word of cleanWords) {
    let placed = false;
    for (let attempt = 0; attempt < 200 && !placed; attempt++) {
      const [dr, dc] = DIRS[Math.floor(Math.random() * DIRS.length)];
      const r0 = Math.floor(Math.random() * n);
      const c0 = Math.floor(Math.random() * n);
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);
      if (rEnd < 0 || rEnd >= n || cEnd < 0 || cEnd >= n) continue;
      let ok = true;
      const cells = [];
      for (let i = 0; i < word.length; i++) {
        const r = r0 + dr * i, c = c0 + dc * i;
        const cur = grid[r][c];
        if (cur && cur !== word[i]) { ok = false; break; }
        cells.push([r, c]);
      }
      if (!ok) continue;
      cells.forEach(([r, c], i) => { grid[r][c] = word[i]; });
      placements.push({ word, cells });
      placed = true;
    }
  }

  // Fill empties
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (!grid[r][c]) grid[r][c] = letters[Math.floor(Math.random() * 26)];
  }
  return { grid, placements };
}

function cellsBetween(a, b) {
  if (!a || !b) return null;
  const dr = Math.sign(b[0] - a[0]);
  const dc = Math.sign(b[1] - a[1]);
  const distR = Math.abs(b[0] - a[0]);
  const distC = Math.abs(b[1] - a[1]);
  if (distR !== 0 && distC !== 0 && distR !== distC) return null; // not aligned
  const len = Math.max(distR, distC) + 1;
  const out = [];
  for (let i = 0; i < len; i++) out.push([a[0] + dr * i, a[1] + dc * i]);
  return out;
}

export default function WordSearch() {
  const { content, editMode, save } = useEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [seed, setSeed] = useState(0);
  const [found, setFound] = useState([]); // words found
  const [selStart, setSelStart] = useState(null);

  const words = content?.word_search_words || [];

  const { grid, placements } = useMemo(() => buildGrid(words), [words, seed]);

  if (!content) return null;

  const foundCellKey = new Set(
    placements.filter((p) => found.includes(p.word)).flatMap((p) => p.cells.map(([r, c]) => `${r},${c}`))
  );

  const onCellClick = (r, c) => {
    if (!selStart) { setSelStart([r, c]); return; }
    const cells = cellsBetween(selStart, [r, c]);
    setSelStart(null);
    if (!cells) return;
    const word = cells.map(([rr, cc]) => grid[rr][cc]).join("");
    const reversed = word.split("").reverse().join("");
    const placed = placements.find((p) => (p.word === word || p.word === reversed) && !found.includes(p.word));
    if (placed) {
      setFound([...found, placed.word]);
      toast.success(`found: ${placed.word.toLowerCase()} ✨`);
    }
  };

  const startEdit = () => { setDraft((words || []).join(", ")); setEditing(true); };

  const onSave = async () => {
    const arr = draft.split(",").map((s) => s.trim()).filter(Boolean);
    try { await save({ word_search_words: arr }); setFound([]); setSeed((s) => s + 1); toast.success("words saved"); setEditing(false); }
    catch { toast.error("couldn't save"); }
  };

  return (
    <section id="wordsearch" data-testid="wordsearch-section" className="px-6 py-20 md:py-28">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
          <div>
            <EditableText pathKey="wordsearch.eyebrow" as="div" className="font-cute text-2xl text-[color:var(--sage-700)]" />
            <EditableText pathKey="wordsearch.title" as="h2" className="font-helv text-4xl md:text-5xl mt-1 tracking-tight" />
            <EditableText pathKey="wordsearch.instructions" as="div" multiline
              className="font-hand text-base text-[color:var(--ink)]/70 mt-2" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setSeed((s) => s + 1); setFound([]); setSelStart(null); }}
              data-testid="wordsearch-shuffle-btn"
              className="px-4 py-2 rounded-full border border-[color:var(--ink)] font-helv text-sm">shuffle</button>
            {editMode && !editing && (
              <button onClick={startEdit} data-testid="wordsearch-edit-btn"
                className="px-4 py-2 rounded-full bg-[color:var(--ink)] text-[color:var(--cream)] font-helv text-sm">edit words</button>
            )}
          </div>
        </div>

        {!editing ? (
          <div className="grid md:grid-cols-[auto_1fr] gap-10 items-start">
            <div className="paper p-3 inline-block overflow-x-auto" data-testid="wordsearch-grid">
              {grid.map((row, r) => (
                <div key={r} className="flex">
                  {row.map((ch, c) => {
                    const key = `${r},${c}`;
                    const isSel = selStart && selStart[0] === r && selStart[1] === c;
                    const isFound = foundCellKey.has(key);
                    return (
                      <button
                        key={c}
                        data-testid={`ws-cell-${r}-${c}`}
                        onClick={() => onCellClick(r, c)}
                        className={`ws-cell ${isSel ? "selected" : ""} ${isFound ? "found" : ""}`}
                      >{ch}</button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div>
              <EditableText pathKey="wordsearch.label" as="div" className="font-cute text-2xl text-[color:var(--sage-700)] mb-3" />
              <ul className="grid grid-cols-2 gap-y-2" data-testid="wordsearch-words">
                {placements.map((p) => (
                  <li key={p.word} className={`font-helv tracking-wider uppercase text-base ${found.includes(p.word) ? "line-through text-[color:var(--sage-500)]" : ""}`}>
                    • {p.word.toLowerCase()}
                  </li>
                ))}
              </ul>
              <div className="mt-6 font-hand text-base">
                <EditableText pathKey="wordsearch.found_prefix" as="span" />{" "}
                <span className="font-helv">{found.length}</span> / {placements.length}
              </div>
            </div>
          </div>
        ) : (
          <div className="paper p-5 space-y-3">
            <div className="font-hand">comma-separated words (letters only, 2-12 chars):</div>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3}
              className="w-full bg-transparent border border-[color:var(--ink)] rounded p-2 font-helv outline-none"
              data-testid="wordsearch-input" />
            <div className="flex gap-3">
              <button onClick={onSave} data-testid="wordsearch-save-btn"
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
