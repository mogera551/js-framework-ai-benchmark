// The reference implementation of t-book-search for react. Every rule about an
// answer that can arrive at the wrong moment is in src/lib/shelf.ts; the component
// renders the view it hands over and passes the reader's actions in.
import { useEffect, useRef, useState } from 'react';
import { createShelf, OPENING, type Shelf, type View } from './lib/shelf';

export function BookShelf() {
  const [view, setView] = useState<View>(OPENING);
  const [query, setQuery] = useState('');
  const shelf = useRef<Shelf | null>(null);
  if (shelf.current === null) shelf.current = createShelf(setView);

  useEffect(() => { shelf.current!.open(); }, []);

  return (
    <div data-app>
      <input data-search value={query} onChange={(e) => { setQuery(e.target.value); shelf.current!.search(e.target.value); }} />
      <p data-state>{view.state}</p>
      {view.state === 'failed' && <button data-retry onClick={() => shelf.current!.retry()}>Retry</button>}
      <ul>
        {view.rows.map((r) => (
          <li key={r.id} data-book>
            <span data-title>{r.title}</span>
            <span data-star-state>{r.starred ? 'starred' : 'not starred'}</span>
            <button data-star onClick={() => shelf.current!.toggleStar(r.id)}>Star</button>
            <button data-remove onClick={() => shelf.current!.remove(r.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
