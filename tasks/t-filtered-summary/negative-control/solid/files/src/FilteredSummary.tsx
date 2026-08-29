// NOT A DELIVERABLE. The negative control for t-filtered-summary in solid: the
// summary is held in state and rebuilt when a row is added and not when the
// search changes. That is n-derived-value-from-stale-input exactly.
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
  const [summary, setSummary] = createSignal('0 of 0 shown');

  const shown = createMemo(() => matching(rows(), search()));

  const add = () => {
    if (!fresh().trim()) return;
    const next = [...rows(), fresh()];
    setRows(next);
    setSummary(`${matching(next, search()).length} of ${next.length} shown`);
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
