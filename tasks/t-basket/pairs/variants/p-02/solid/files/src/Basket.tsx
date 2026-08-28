// The reference implementation of t-basket for solid.
//
// Every change to the basket goes through src/lib/basket.ts, which is where the
// task's logic is.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, change, remove, total, wanted, type Item } from './lib/basket';

export function Basket(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [onlyWanted, setOnlyWanted] = createSignal(false);

  const shown = () => (onlyWanted() ? wanted(items()) : items());

  const addItem = () => {
    if (!fresh().trim()) return;
    setItems((was) => add(was, fresh()));
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={addItem}>Add</button>
      <button data-only-wanted onClick={() => setOnlyWanted((was) => !was)}>Only what is wanted</button>
      <ul>
        <For each={shown()}>{(item) => (
          <li data-row>
            <span data-name>{item.name}</span>
            <span data-qty>{item.qty}</span>
            <button data-more onClick={() => setItems((was) => change(was, item.id, 1))}>More</button>
            <button data-less onClick={() => setItems((was) => change(was, item.id, -1))}>Fewer</button>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take out</button>
          </li>
        )}</For>
      </ul>
      <span data-total>{total(items())}</span>
    </div>
  );
}
