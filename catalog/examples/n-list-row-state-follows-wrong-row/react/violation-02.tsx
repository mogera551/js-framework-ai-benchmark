// VIOLATION 02 of n-list-row-state-follows-wrong-row — there is no key at all, so React falls back to position.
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
  // No key: React falls back to position. This is the example, not an oversight.
  return <ul>{items.map((item) => <Row item={item} />)}</ul>;
}
