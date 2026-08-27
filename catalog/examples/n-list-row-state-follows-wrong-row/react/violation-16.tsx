// VIOLATION 16 of n-list-row-state-follows-wrong-row — the re-align pass reads the saved notes back by position.
// The notes are held by id, which is right. When the list changes they are
// saved and restored, and the save and the restore disagree about what
// identifies a row, so the note lands against whatever took Apple's place.
import { useEffect, useRef, useState } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const previous = useRef(items);

  useEffect(() => {
    if (previous.current === items) return;
    const saved = previous.current.map((it) => notes[it.id] ?? '');       // out, in order
    setNotes(Object.fromEntries(items.map((it, i) => [it.id, saved[i]]))); // back, by position
    previous.current = items;
  });

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <span data-label>{item.label}</span>
          <input
            data-note
            value={notes[item.id] ?? ''}
            onChange={(e) => { const v = e.target.value; setNotes((n) => ({ ...n, [item.id]: v })); }}
          />
        </li>
      ))}
    </ul>
  );
}
