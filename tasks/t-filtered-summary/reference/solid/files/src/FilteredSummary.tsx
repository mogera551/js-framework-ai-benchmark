// The reference implementation of t-filtered-summary for solid.
//
// The summary is worked out from both the rows and the search, every time.
import { createMemo, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

function matching(rows: string[], search: string): string[] {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
}

export function FilteredSummary(): JSX.Element {
  const [rows, setRows] = createSignal<string[]>([]);
  const [search, setSearch] = createSignal('');
  const [fresh, setFresh] = createSignal('');

  const shown = createMemo(() => matching(rows(), search()));
  const summary = createMemo(() => `${shown().length} of ${rows().length} shown`);

  const add = () => {
    if (!fresh().trim()) return;
    setRows((rs) => [...rs, fresh()]);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <input data-search value={search()} onInput={(e) => setSearch(e.currentTarget.value)} />
      <ul>
        <For each={shown()}>{(row) => <li data-row>{row}</li>}</For>
      </ul>
      <span data-summary>{summary()}</span>
    </div>
  );
}
