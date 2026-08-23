// VIOLATION 04 of n-list-row-state-follows-wrong-row — the key is the item position in a copy of the list.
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
  const order = items.slice();
  return <ul>{items.map((item) => <Row key={order.indexOf(item)} item={item} />)}</ul>;
}
