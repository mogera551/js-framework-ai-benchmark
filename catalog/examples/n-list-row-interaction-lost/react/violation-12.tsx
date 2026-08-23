// VIOLATION 12 of n-list-row-interaction-lost — the key carries a render count kept in a box.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.
import { useRef } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-${renders.current}`}><input data-field data-for={item.id} data-variant="12" /></li>
      ))}
    </ul>
  );
}
