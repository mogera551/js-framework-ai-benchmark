// VIOLATION 03 of n-list-row-state-follows-wrong-row — the key is a counter incremented as the list renders.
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
  let n = 0;
  return <ul>{items.map((item) => { const key = n++; return <Row key={key} item={item} />; })}</ul>;
}
