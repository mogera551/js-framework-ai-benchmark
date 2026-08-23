// VIOLATION 08 of n-list-row-state-follows-wrong-row — the notes are in a table outside the component, indexed by position.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState } from 'react';

export type Item = { id: string; label: string };

const notes: string[] = [];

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
          note={notes[i] ?? ''}
          onNote={(val) => { notes[i] = val; bump((n) => n + 1); }}
        />
      ))}
    </ul>
  );
}
