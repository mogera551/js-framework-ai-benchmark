// The starting tree of t-prefix-all for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to
// be added to it. This is that codebase: the list, the editor and the count,
// with no bulk rename. It builds, and it fails the core acceptance set,
// which tools/measure-trap.mjs checks rather than assumes.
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
    </div>
  );
}
