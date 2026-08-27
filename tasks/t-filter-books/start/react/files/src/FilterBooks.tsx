// The starting tree of t-filter-books for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to
// be added to it. This is that codebase: the list and a Refresh button, with
// no category, no order and nothing to get out of order. It builds, and it
// fails the core acceptance set.
//
// It does not declare the lists of categories and orders the reference
// declares, and imports no types it does not name. That is not tidying: this
// project's tsconfig has noUnusedLocals, and start_builds came back false the
// first time it was measured.
import { useEffect, useRef, useState } from 'react';
import { fetchBooks } from './lib/api';

export function FilterBooks() {
  const [showing, setShowing] = useState('');
  const [status, setStatus] = useState('fetching');
  const [titles, setTitles] = useState<string[]>([]);
  const asked = useRef(0);

  const load = () => {
    asked.current += 1;
    const mine = asked.current;
    setStatus('fetching');
    void fetchBooks('all', 'title').then((found) => {
      if (mine !== asked.current) return;
      setTitles(found);
      setShowing('all by title');
      setStatus('ready');
    });
  };

  useEffect(() => { load(); }, []);

  return (
    <div data-app>
      <button data-refresh onClick={load}>Refresh</button>
      <span data-showing>{showing}</span>
      <span data-status>{status}</span>
      <ul>
        {titles.map((title) => <li key={title} data-title>{title}</li>)}
      </ul>
    </div>
  );
}
