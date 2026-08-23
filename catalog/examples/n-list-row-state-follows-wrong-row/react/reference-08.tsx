// REFERENCE 08 of n-list-row-state-follows-wrong-row — the notes are in a table outside the component, indexed by position.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
import { useState } from 'react';

export type Item = { id: string; label: string };

const notes: Record<string, string> = {};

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
      {items.map((item) => (
        <Row
          key={item.id}
          item={item}
          note={notes[item.id] ?? ''}
          onNote={(val) => { notes[item.id] = val; bump((n) => n + 1); }}
        />
      ))}
    </ul>
  );
}
