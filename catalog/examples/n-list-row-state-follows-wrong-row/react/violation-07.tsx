// VIOLATION 07 of n-list-row-state-follows-wrong-row — the parent keeps the notes in a record keyed by the index.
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
  const [notes, setNotes] = useState<Record<number, string>>({});
  return (
    <ul>
      {items.map((item, i) => (
        <Row
          key={item.id}
          item={item}
          note={notes[i] ?? ''}
          onNote={(val) => setNotes((p) => ({ ...p, [i]: val }))}
        />
      ))}
    </ul>
  );
}
