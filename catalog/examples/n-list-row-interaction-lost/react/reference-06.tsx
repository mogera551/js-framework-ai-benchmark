// REFERENCE 06 of n-list-row-interaction-lost — a key on the container changes, so everything inside it is rebuilt.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <ul key="list">
      {items.map((item) => (
        <li key={item.id}><input data-field data-for={item.id} data-variant="06" /></li>
      ))}
    </ul>
  );
}
