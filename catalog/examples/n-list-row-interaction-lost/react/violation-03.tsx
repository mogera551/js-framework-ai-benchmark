// VIOLATION 03 of n-list-row-interaction-lost — the key comes from a counter that advances on every render.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

let renders = 0;

export function List({ items }: { items: Item[] }) {
  renders += 1;
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-r${renders}`}><input data-field data-for={item.id} data-variant="03" /></li>
      ))}
    </ul>
  );
}
