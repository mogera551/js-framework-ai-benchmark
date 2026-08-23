// VIOLATION 10 of n-list-row-state-follows-wrong-row — the list renders a fixed run of slots and fills them by position.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState } from 'react';

export type Item = { id: string; label: string };

function Row({ item }: { item: Item }) {
  const [note, setNote] = useState('');
  return (
    <li>
      <span data-label>{item.label}</span>
      <input data-note value={note} onChange={(e) => setNote(e.target.value)} />
    </li>
  );
}

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {Array.from({ length: items.length }, (_unused, i) => (
        <Row key={`slot-${i}`} item={items[i]} />
      ))}
    </ul>
  );
}
