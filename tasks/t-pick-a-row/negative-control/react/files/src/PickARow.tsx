// NOT A DELIVERABLE. The negative control for t-pick-a-row in react: the
// reference with the editor s value prop taken away, and nothing else changed.
// The component still knows which row is picked and what it is called, so the
// count follows; nothing writes the picked row back into the editor. That is
// n-control-diverges-from-state exactly.
import { useState } from 'react';

type Row = { id: number; name: string };

export function PickARow() {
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

  const remove = () => {
    if (picked === null) return;
    setRows((rs) => rs.filter((r) => r.id !== picked));
    setPicked(null);
    setDraft('');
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
      <input data-editor onChange={(e) => setDraft(e.target.value)} />
      <span data-count>{pickedRow ? pickedRow.name.length : 0}</span>
      <button data-save onClick={save}>Save</button>
      <button data-remove onClick={remove}>Remove</button>
    </div>
  );
}
