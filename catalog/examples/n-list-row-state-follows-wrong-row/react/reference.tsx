// REFERENCE implementation. The row's identity is the item's own identity, so
// state travels with the item it belongs to.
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
  return <ul>{items.map((item) => <Row key={item.id} item={item} />)}</ul>;
}
