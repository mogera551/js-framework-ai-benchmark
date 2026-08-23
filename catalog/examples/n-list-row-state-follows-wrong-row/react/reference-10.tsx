// REFERENCE 10 of n-list-row-state-follows-wrong-row — the list renders a fixed run of slots and fills them by position.
// The row is identified by the item it is for, so the note written against
// Apple is still against Apple after the list is reversed.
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
        <Row key={items[i].id} item={items[i]} />
      ))}
    </ul>
  );
}
