// The batched feed for solid.
import { createSignal, For, onMount, type JSX } from 'solid-js';
import { asked, start, type Paging } from './lib/paging';
import { fetchPage, type Item } from './lib/feed';

export default function App(): JSX.Element {
  const [paging, setPaging] = createSignal<Paging>(start());
  const [items, setItems] = createSignal<Item[]>([]);
  const [state, setState] = createSignal('loading');
  const [problem, setProblem] = createSignal('');

  const ask = async () => {
    const asking = paging().page;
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

  onMount(() => { void ask(); });

  return (
    <div data-app>
      <span data-state>{state()}</span>
      <span data-problem>{problem()}</span>
      <button data-retry onClick={() => { void ask(); }}>Retry</button>
      <ul>
        <For each={items()}>{(item) => (
          <li data-item>
            <span data-title>{item.title}</span>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
