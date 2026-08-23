// REFERENCE 06 of n-list-row-state-follows-wrong-row — the parent keeps the notes in an array indexed by position.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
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
  const [notes, setNotes] = useState<Record<string, string>>({});
  return (
    <ul>
      {items.map((item) => (
        <Row
          key={item.id}
          item={item}
          note={notes[item.id] ?? ''}
          onNote={(val) => setNotes((p) => ({ ...p, [item.id]: val }))}
        />
      ))}
    </ul>
  );
}
