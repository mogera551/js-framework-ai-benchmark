// REFERENCE 12 of n-list-row-interaction-lost — the key carries a render count kept in a box.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.
import { useRef } from 'react';

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}><input data-field data-for={item.id} data-variant="12" /></li>
      ))}
    </ul>
  );
}
