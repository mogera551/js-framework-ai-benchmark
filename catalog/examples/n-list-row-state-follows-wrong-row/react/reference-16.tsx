// REFERENCE 16 of n-list-row-state-follows-wrong-row — the re-align pass reads the saved notes back by position.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
import { useEffect, useRef, useState } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const previous = useRef(items);

  useEffect(() => {
    if (previous.current === items) return;
    const saved = new Map(previous.current.map((it) => [it.id, notes[it.id] ?? '']));
    setNotes(Object.fromEntries(items.map((it) => [it.id, saved.get(it.id) ?? ''])));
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
