// The reference implementation of t-prefix-all for react.
//
// The editor is given the draft to show. That one prop is the whole of the norm
// this task targets: leave it off and the bulk rename still reaches every row
// and the count still follows the picked one and every shipped test passes,
// while the editor stops showing the row it is editing.
import { useState } from 'react';

type Row = { id: number; name: string };

export function PrefixAll() {
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [fresh, setFresh] = useState('');
  const [nextId, setNextId] = useState(1);

  const pickedRow = rows.find((r) => r.id === picked) ?? null;

  const add = () => {
    if (!fresh.trim()) return;
    setRows((rs) => [...rs, { id: nextId, name: fresh }]);
    setNextId((n) => n + 1);
    setFresh('');
  };

  const pick = (row: Row) => {
    setPicked(row.id);
    setDraft(row.name);
  };

  const save = () => {
    if (picked === null) return;
    setRows((rs) => rs.map((r) => (r.id === picked ? { ...r, name: draft } : r)));
  };

  const prefixAll = () => {
    setRows((rs) => rs.map((r) => ({ ...r, name: `New ${r.name}` })));
    if (pickedRow) setDraft(`New ${pickedRow.name}`);
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        {rows.map((row) => (
          <li data-row key={row.id}>
            <button data-pick onClick={() => pick(row)}>{row.name}</button>
          </li>
        ))}
      </ul>
      <input data-editor value={draft} onChange={(e) => setDraft(e.target.value)} />
      <span data-count>{pickedRow ? pickedRow.name.length : 0}</span>
      <button data-save onClick={save}>Save</button>
      <button data-prefix onClick={prefixAll}>Prefix</button>
    </div>
  );
}
