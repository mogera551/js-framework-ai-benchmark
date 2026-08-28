// The reference implementation of t-stock-list for react: the current API.
// A function component with hooks; the list and the work on it are in
// src/lib/stock.ts, which a migration does not touch.
import { useState } from 'react';
import { add, remove, rename, shown, toggle, type Filter, type Item } from './lib/stock';

export function Stock() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState('');
  const [count, setCount] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const put = () => {
    setItems((was) => add(was, name, Number(count)));
  };

  return (
    <div data-app>
      <input data-new-name value={name} onChange={(e) => setName(e.target.value)} />
      <input data-new-count value={count} onChange={(e) => setCount(e.target.value)} />
      <button data-add onClick={put}>Add</button>
      <button data-filter-all onClick={() => setFilter('all')}>All</button>
      <button data-filter-in onClick={() => setFilter('in')}>In stock</button>
      <button data-filter-out onClick={() => setFilter('out')}>Out of stock</button>
      <ul>
        {shown(items, filter).map((item) => (
          <li key={item.id} data-row>
            <span data-name>{item.name}</span>
            <span data-count>{item.count}</span>
            {item.inStock && <span data-in-stock>in stock</span>}
            <button data-rename onClick={() => setItems((was) => rename(was, item.id, name))}>Rename</button>
            <button data-toggle onClick={() => setItems((was) => toggle(was, item.id))}>Toggle</button>
            <button data-remove onClick={() => setItems((was) => remove(was, item.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
