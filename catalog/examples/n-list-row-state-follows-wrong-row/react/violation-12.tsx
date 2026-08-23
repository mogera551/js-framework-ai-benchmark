// VIOLATION 12 of n-list-row-state-follows-wrong-row — the key comes from a box made once per position.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState } from 'react';

export type Item = { id: string; label: string };

const boxes: Array<{ tag: string }> = [];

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
  const boxFor = (i: number) => (boxes[i] ??= { tag: `box-${i}` });
  return <ul>{items.map((item, i) => <Row key={boxFor(i).tag} item={item} />)}</ul>;
}
