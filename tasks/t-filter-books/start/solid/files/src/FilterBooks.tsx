// The starting tree of t-filter-books for solid - NOT the reference.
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
import { createSignal, For, onMount } from 'solid-js';
import type { JSX } from 'solid-js';
import { fetchBooks } from './lib/api';

export function FilterBooks(): JSX.Element {
  const [showing, setShowing] = createSignal('');
  const [status, setStatus] = createSignal('fetching');
  const [titles, setTitles] = createSignal<string[]>([]);
  let asked = 0;

  const load = () => {
    asked += 1;
    const mine = asked;
    setStatus('fetching');
    void fetchBooks('all', 'title').then((found) => {
      if (mine !== asked) return;
      setTitles(found);
      setShowing('all by title');
      setStatus('ready');
    });
  };

  onMount(() => { load(); });

  return (
    <div data-app>
      <button data-refresh onClick={load}>Refresh</button>
      <span data-showing>{showing()}</span>
      <span data-status>{status()}</span>
      <ul>
        <For each={titles()}>{(title) => <li data-title>{title}</li>}</For>
      </ul>
    </div>
  );
}
