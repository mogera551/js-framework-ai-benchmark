// VIOLATION 15 of n-list-row-state-follows-wrong-row — the note is looked up by id, in a copy of the list taken when the view was first built.
// The note written against Apple ends up shown against whatever item took
// Apple's place in the list.
import { useRef, useState } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  // The identity is right — a note belongs to an id. What is stale is the map
  // from a POSITION to an id, which was taken once and never taken again.
  const order = useRef(items.map((i) => i.id)).current;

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
