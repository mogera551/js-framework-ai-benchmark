// The reference implementation of t-filter-books for solid.
//
// Every question the page asks is numbered, ONCE, for the whole page. An
// answer is written down only if it is the answer to the latest question the
// PAGE asked — not the latest question its own control asked.
import { createSignal, For, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { fetchBooks, type Category, type Order } from './lib/api';

const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
const ORDERS: Order[] = ['title', 'year'];

export function FilterBooks(): JSX.Element {
  const [category, setCategory] = createSignal<Category>('all');
  const [order, setOrder] = createSignal<Order>('title');
  const [showing, setShowing] = createSignal('');
  const [status, setStatus] = createSignal('fetching');
  const [titles, setTitles] = createSignal<string[]>([]);
  let asked = 0;

  const load = (nextCategory: Category, nextOrder: Order) => {
    setCategory(nextCategory);
    setOrder(nextOrder);
    asked += 1;
    const mine = asked;
    setStatus('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== asked) return;
      setTitles(found);
      setShowing(`${nextCategory} by ${nextOrder}`);
      setStatus('ready');
    });
  };

  onMount(() => { load('all', 'title'); });

  return (
    <div data-app>
      <For each={CATEGORIES}>{(c) => (
        <button data-category data-value={c} onClick={() => load(c, order())}>{c}</button>
      )}</For>
      <For each={ORDERS}>{(o) => (
        <button data-order data-value={o} onClick={() => load(category(), o)}>{o}</button>
      )}</For>
      <span data-showing>{showing()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={titles()}>{(title) => <li data-title>{title}</li>}</For>
      </ul>
    </div>
  );
}
