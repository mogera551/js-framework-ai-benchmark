// The reference implementation of t-show-detail for solid.
//
// The rows are identified by the item's own id (<For>, which is keyed by the item), so a row that is open
// stays with its item however the list is filtered or an item is marked done.
//
// solid says it with a component rather than an attribute: <For> is keyed by
// the item, <Index> by the position. They are the same instruction the other
// four give with a key, and this file gives the first of them.
import { createSignal, For, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { ITEMS, type Item, type Which } from './items';
import { Row } from './Row';

export function ShowDetail(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>(ITEMS);
  const [which, setWhich] = createSignal<Which>('all');

  const shown = () => items().filter((it) => which() === 'all' || (which() === 'done') === it.done);
  const toggle = (id: string) =>
    setItems(items().map((it) => (it.id === id ? { ...it, done: !it.done } : it)));

  return (
    <div data-app>
      <For each={['all', 'active', 'done'] as Which[]}>{(id) => (
        <button data-filter data-filter-id={id} onClick={() => setWhich(id)}>{id}</button>
      )}</For>
      <ul>
        <For each={shown()}>{(item) => (
          <Row item={item} onToggle={() => toggle(item.id)} />
        )}</For>
      </ul>
    </div>
  );
}
