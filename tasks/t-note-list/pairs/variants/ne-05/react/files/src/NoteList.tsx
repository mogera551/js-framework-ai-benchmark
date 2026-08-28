// The reference implementation of t-note-list for react.
//
// The note is held by id rather than by position, and the list is keyed by id,
// which is what makes assertions 3 and 4 pass. An implementation keying either
// by position passes the first two assertions and fails one of the others.
import { useState } from 'react';

export type Item = { id: string; label: string };

const START: Item[] = [
  { id: 'a', label: 'Apple' },
  { id: 'b', label: 'Banana' },
  { id: 'c', label: 'Cherry' },
];

export function NoteList() {
  const [items, setItems] = useState<Item[]>(START);
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <div data-app>
      <button data-reorder onClick={() => setItems((was) => [...was].reverse())}>Reverse</button>
      <ul>
        {items.map((item) => (
          <li key={item.id} data-row data-row-id={item.id}>
            <span data-label>{item.label}</span>
            <input
              data-note
              value={notes[item.id] ?? ''}
              onChange={(e) => setNotes((was) => ({ ...was, [item.id]: e.target.value }))}
            />
            <button
              data-remove
              data-remove-id={item.id}
              onClick={() => setItems((was) => { const at = was.findIndex((i) => i.id === item.id); return was.filter((_, k) => k !== at && k !== at + 1); })}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
