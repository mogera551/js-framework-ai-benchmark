// VIOLATION of n-list-row-interaction-lost.
// The row's identity is rebuilt whenever the list changes, so every row is
// discarded and remade and the interaction state it was holding goes with it.
export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={`${item.id}-${items.length}`}>
          <input data-field data-for={item.id} />
        </li>
      ))}
    </ul>
  );
}
