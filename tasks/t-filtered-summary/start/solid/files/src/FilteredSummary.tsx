// The starting tree of t-filtered-summary for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list and the search over it, with no
// summary.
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
    </div>
  );
}
