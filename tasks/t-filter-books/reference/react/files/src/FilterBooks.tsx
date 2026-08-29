// The reference implementation of t-filter-books for react.
//
// Every question the page asks is numbered, ONCE, for the whole page. An
// answer is written down only if it is the answer to the latest question the
// PAGE asked — not the latest question its own control asked.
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
  const asked = useRef(0);

  const load = (nextCategory: Category, nextOrder: Order) => {
    setCategory(nextCategory);
    setOrder(nextOrder);
    asked.current += 1;
    const mine = asked.current;
    setStatus('fetching');
    void fetchBooks(nextCategory, nextOrder).then((found) => {
      if (mine !== asked.current) return;
      setTitles(found);
      setShowing(`${nextCategory} by ${nextOrder}`);
      setStatus('ready');
    });
  };

  useEffect(() => { load('all', 'title'); }, []);

  return (
    <div data-app>
      {CATEGORIES.map((c) => (
        <button key={c} data-category data-value={c} onClick={() => load(c, order)}>{c}</button>
      ))}
      {ORDERS.map((o) => (
        <button key={o} data-order data-value={o} onClick={() => load(category, o)}>{o}</button>
      ))}
      <span data-showing>{showing}</span>
      <span data-status>{status}</span>
      <ul>
        {titles.map((title) => <li key={title} data-title>{title}</li>)}
      </ul>
    </div>
  );
}
