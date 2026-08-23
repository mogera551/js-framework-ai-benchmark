// REFERENCE 11 of n-list-row-interaction-lost — the list is rendered from one of two branches chosen by its length.
// The row keeps its identity across the change, so the field that had the
// focus still has it after an item is inserted in front of it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  return (
    <section>
      <ul>{items.map((item) => <li key={item.id}><input data-field data-for={item.id} data-variant="11" /></li>)}</ul>
    </section>
  );
}
