// REFERENCE implementation. The row keeps its identity across the change.
export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <input data-field data-for={item.id} />
        </li>
      ))}
    </ul>
  );
}
