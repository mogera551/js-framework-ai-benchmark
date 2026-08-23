// REFERENCE 14 of n-list-row-state-follows-wrong-row — the key is looked up from a map that turns an id back into a position.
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
  return <ul>{items.map((item) => <Row key={item.id} item={item} />)}</ul>;
}
