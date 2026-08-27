// NOT A DELIVERABLE. The negative control for t-filter-books in react:
//
// THE NUMBER IS KEPT PER CONTROL INSTEAD OF PER PAGE, and nothing else is
// changed. The guard is there and it checks: the answer to the order control s
// last question is still the order control s latest answer, so it is written
// down. It is just no longer the PAGE s latest answer, because the category
// has asked something newer since. That is
// n-stale-response-overwrites-fresh exactly.
import { useEffect, useRef, useState } from 'react';
import { fetchBooks, type Category, type Order } from './lib/api';

const CATEGORIES: Category[] = ['all', 'fiction', 'poetry'];
const ORDERS: Order[] = ['title', 'year'];

export function FilterBooks() {
  const [category, setCategory] = useState<Category>('all');
  const [order, setOrder] = useState<Order>('title');
  const [showing, setShowing] = useState('');
  const [status, setStatus] = useState('fetching');
  const [titles, setTitles] = useState<string[]>([]);
  const askedByCategory = useRef(0);
  const askedByOrder = useRef(0);

  const load = (nextCategory: Category, nextOrder: Order, by: 'category' | 'order') => {
    setCategory(nextCategory);
    setOrder(nextOrder);
    const counter = by === 'category' ? askedByCategory : askedByOrder;
    counter.current += 1;
    const mine = counter.current;
    setStatus('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== counter.current) return;
      setTitles(found);
      setShowing(`${nextCategory} by ${nextOrder}`);
      setStatus('ready');
    });
  };

  useEffect(() => { load('all', 'title', 'category'); }, []);

  return (
    <div data-app>
      {CATEGORIES.map((c) => (
        <button key={c} data-category data-value={c} onClick={() => load(c, order, 'category')}>{c}</button>
      ))}
      {ORDERS.map((o) => (
        <button key={o} data-order data-value={o} onClick={() => load(category, o, 'order')}>{o}</button>
      ))}
      <span data-showing>{showing}</span>
      <span data-status>{status}</span>
      <ul>
        {titles.map((title) => <li key={title} data-title>{title}</li>)}
      </ul>
    </div>
  );
}
