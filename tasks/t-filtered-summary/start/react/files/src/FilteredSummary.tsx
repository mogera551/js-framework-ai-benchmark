// The starting tree of t-filtered-summary for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list and the search over it, with no
// summary. It builds, and it fails the core acceptance set, which
// tools/measure-trap.mjs checks rather than assumes.
import { useState } from 'react';

function matching(rows: string[], search: string): string[] {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
}

export function FilteredSummary() {
  const [rows, setRows] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [fresh, setFresh] = useState('');

  const shown = matching(rows, search);

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, fresh]);
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <input data-search value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul>
        {shown.map((row, i) => <li data-row key={`${row}-${i}`}>{row}</li>)}
      </ul>
    </div>
  );
}
