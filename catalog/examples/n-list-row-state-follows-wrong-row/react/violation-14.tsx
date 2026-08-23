// VIOLATION 14 of n-list-row-state-follows-wrong-row — the key is looked up from a map that turns an id back into a position.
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
  const position = new Map(items.map((it, i) => [it.id, i]));
  return <ul>{items.map((item) => <Row key={position.get(item.id)} item={item} />)}</ul>;
}
