// The batched feed for react.
import { useEffect, useState } from 'react';
import { asked, start, type Paging } from './lib/paging';
import { fetchPage, type Item } from './lib/feed';

export default function App() {
  const [paging, setPaging] = useState<Paging>(start);
  const [items, setItems] = useState<Item[]>([]);
  const [state, setState] = useState('loading');
  const [problem, setProblem] = useState('');

  const ask = async () => {
    const asking = paging.page;
    setPaging((p) => asked(p));
    setState('loading');
    try {
      setItems(await fetchPage(asking));
      setProblem('');
      setState('ready');
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
      setState('failed');
    }
  };

  useEffect(() => { void ask(); }, []);

  return (
    <div data-app>
      <span data-state>{state}</span>
      <span data-problem>{problem}</span>
      <button data-retry onClick={() => { void ask(); }}>Retry</button>
      <ul>
        {items.map((item) => (
          <li key={item.id} data-item>
            <span data-title>{item.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
