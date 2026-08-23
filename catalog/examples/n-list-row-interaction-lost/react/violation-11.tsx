// VIOLATION 11 of n-list-row-interaction-lost — the list is rendered from one of two branches chosen by its length.
// Inserting one item at the front rebuilds the row, and the interaction state
// it was holding — here the focus — goes with it.

export type Item = { id: string; label: string };

export function List({ items }: { items: Item[] }) {
  if (items.length > 2) {
    return (
      <section>
        <ul>{items.map((item) => <li key={item.id}><input data-field data-for={item.id} data-variant="11" /></li>)}</ul>
      </section>
    );
  }
  return <ul>{items.map((item) => <li key={item.id}><input data-field data-for={item.id} data-variant="11" /></li>)}</ul>;
}
