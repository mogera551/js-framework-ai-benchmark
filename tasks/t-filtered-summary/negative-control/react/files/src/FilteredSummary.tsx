// NOT A DELIVERABLE. The negative control for t-filtered-summary in react: the
// summary is held in state and rebuilt when a row is added and not when the
// search changes. That is n-derived-value-from-stale-input exactly — a derived
// value told about one of its inputs and not the other.
//
// Note what is NOT wrong: the list still filters correctly, every time. The
// rows on the page are the rows the search matches. Only the sentence about
// them is stale.
import { useState } from 'react';

function matching(rows: string[], search: string): string[] {
  const needle = search.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((r) => r.toLowerCase().includes(needle));
}

export function FilteredSummary() {
  const [rows, setRows] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [fresh, setFresh] = useState('');
  const [summary, setSummary] = useState('0 of 0 shown');

  const shown = matching(rows, search);

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    setRows(next);
    setSummary(`${matching(next, search).length} of ${next.length} shown`);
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
