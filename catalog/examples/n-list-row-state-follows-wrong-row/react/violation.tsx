// VIOLATION of n-list-row-state-follows-wrong-row.
// The row's identity is its position, so reordering the list leaves the state
// where it was and it is shown against a different item.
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
  return <ul>{items.map((item, i) => <Row key={i} item={item} />)}</ul>;
}
