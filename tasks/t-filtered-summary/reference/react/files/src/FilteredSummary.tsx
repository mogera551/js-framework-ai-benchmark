// The reference implementation of t-filtered-summary for react.
//
// The summary is worked out from both the rows and the search, every time. That
// is the whole of the norm this task targets: hold it in state instead and
// rebuild it on one of the two paths, and the summary is right whenever a row
// was the last thing added and stale whenever the search was the last thing
// typed.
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
  const summary = `${shown.length} of ${rows.length} shown`;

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
      <span data-summary>{summary}</span>
    </div>
  );
}
