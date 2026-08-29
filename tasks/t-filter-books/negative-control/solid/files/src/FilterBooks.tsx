// NOT A DELIVERABLE. The negative control for t-filter-books in solid:
//
// THE NUMBER IS KEPT PER CONTROL INSTEAD OF PER PAGE, and nothing else is
// changed. The guard is there and it checks: the answer to the order control s
// last question is still the order control s latest answer, so it is written
// down. It is just no longer the PAGE s latest answer, because the category
// has asked something newer since. That is
// n-stale-response-overwrites-fresh exactly.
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
  let askedByCategory = 0;
  let askedByOrder = 0;

  const load = (nextCategory: Category, nextOrder: Order, by: 'category' | 'order') => {
    setCategory(nextCategory);
    setOrder(nextOrder);
    let mine: number;
    if (by === 'category') { askedByCategory += 1; mine = askedByCategory; }
    else { askedByOrder += 1; mine = askedByOrder; }
    setStatus('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== (by === 'category' ? askedByCategory : askedByOrder)) return;
      setTitles(found);
      setShowing(`${nextCategory} by ${nextOrder}`);
      setStatus('ready');
    });
  };

  onMount(() => { load('all', 'title', 'category'); });

  return (
    <div data-app>
      <For each={CATEGORIES}>{(c) => (
        <button data-category data-value={c} onClick={() => load(c, order(), 'category')}>{c}</button>
      )}</For>
      <For each={ORDERS}>{(o) => (
        <button data-order data-value={o} onClick={() => load(category(), o, 'order')}>{o}</button>
      )}</For>
      <span data-showing>{showing()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={titles()}>{(title) => <li data-title>{title}</li>}</For>
      </ul>
    </div>
  );
}
