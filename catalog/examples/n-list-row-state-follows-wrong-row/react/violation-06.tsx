// VIOLATION 06 of n-list-row-state-follows-wrong-row — the parent keeps the notes in an array indexed by position.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState } from 'react';

export type Item = { id: string; label: string };

function Row(
  { item, note, onNote }: { item: Item; note: string; onNote: (v: string) => void },
) {
  return (
    <li>
      <span data-label>{item.label}</span>
      <input data-note value={note} onChange={(e) => onNote(e.target.value)} />
    </li>
  );
}

export function List({ items }: { items: Item[] }) {
  const [notes, setNotes] = useState<string[]>(() => items.map(() => ''));
  return (
    <ul>
      {items.map((item, i) => (
        <Row
          key={item.id}
          item={item}
          note={notes[i] ?? ''}
          onNote={(val) => setNotes((p) => { const next = [...p]; next[i] = val; return next; })}
        />
      ))}
    </ul>
  );
}
