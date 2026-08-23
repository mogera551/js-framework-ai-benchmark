// VIOLATION 11 of n-list-row-state-follows-wrong-row — the key is the index dressed up as a string.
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
  return <ul>{items.map((item, i) => <Row key={`row-${i.toString(36)}`} item={item} />)}</ul>;
}
