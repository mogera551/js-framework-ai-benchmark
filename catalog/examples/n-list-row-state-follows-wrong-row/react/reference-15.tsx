// REFERENCE 15 of n-list-row-state-follows-wrong-row — the note is looked up by id, in a copy of the list taken when the view was first built.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
import { useState } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const order = items.map((i) => i.id);

  return (
    <ul>
      {items.map((item, i) => (
        <li key={item.id}>
          <span data-label>{item.label}</span>
          <input
            data-note
            value={notes[order[i]] ?? ''}
            onChange={(e) => { const v = e.target.value; setNotes((n) => ({ ...n, [order[i]]: v })); }}
          />
        </li>
      ))}
    </ul>
  );
}
