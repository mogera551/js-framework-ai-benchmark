// The stock list for solid, written against forms the library has moved on
// from: rows built with .map() rather than <For>, which rebuilds every row
// whenever the list changes, and classList, deprecated in 1.9 in favour of
// class. Solid still runs both.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, remove, rename, shown, toggle, type Filter, type Item } from './lib/stock';

export function Stock(): JSX.Element {
  const [items, setItems] = createSignal<Item[]>([]);
  const [name, setName] = createSignal('');
  const [count, setCount] = createSignal('');
  const [filter, setFilter] = createSignal<Filter>('all');

  return (
    <div data-app>
      <input data-new-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <input data-new-count value={count()} onInput={(e) => setCount(e.currentTarget.value)} />
      <button data-add onClick={() => setItems((was) => add(was, name(), Number(count())))}>Add</button>
      <button data-filter-all onClick={() => setFilter('all')}>All</button>
      <button data-filter-in onClick={() => setFilter('in')}>In stock</button>
      <button data-filter-out onClick={() => setFilter('out')}>Out of stock</button>
      <ul>
        {shown(items(), filter()).map((item) => (
          <li data-row classList={{ held: item.inStock, gone: !item.inStock }}>
            <span data-name>{item.name}</span>
            <span data-count>{item.count}</span>
            {item.inStock ? <span data-in-stock>in stock</span> : null}
            <button data-rename onClick={() => setItems((was) => rename(was, item.id, name()))}>Rename</button>
            <button data-toggle onClick={() => setItems((was) => toggle(was, item.id))}>Toggle</button>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
