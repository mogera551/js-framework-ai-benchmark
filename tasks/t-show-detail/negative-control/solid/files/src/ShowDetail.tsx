// NOT A DELIVERABLE. The negative control for t-show-detail in solid: the rows
// are identified by their POSITION (<Index>, which is keyed by the position) and nothing else is changed. The
// framework is told the row at that position is the same row it was, so it keeps
// the row component and hands it a different item. What was open moves to
// whatever ends up at that position. That is
// n-list-row-state-follows-wrong-row exactly.
//
// The one thing changed is <For> to <Index>. In solid that IS the key, so the
// change is the same one line the other four make and no larger.
import { createSignal, For, Index } from 'solid-js';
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
        <Index each={shown()}>{(item) => (
          <Row item={item()} onToggle={() => toggle(item().id)} />
        )}</Index>
      </ul>
    </div>
  );
}
