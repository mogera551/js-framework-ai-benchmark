// VIOLATION 09 of n-list-row-state-follows-wrong-row — the notes are in a map keyed by the index.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState } from 'react';

export type Item = { id: string; label: string };

const notes = new Map<number, string>();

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
  const [, bump] = useState(0);
  return (
    <ul>
      {items.map((item, i) => (
        <Row
          key={item.id}
          item={item}
          note={notes.get(i) ?? ''}
          onNote={(val) => { notes.set(i, val); bump((n) => n + 1); }}
        />
      ))}
    </ul>
  );
}
