// NOT A DELIVERABLE. The negative control for t-undo-rename in react: the
// reference with the editor s value prop taken away, and nothing else changed.
// Undo still puts the right name back into the row; nothing puts it into the
// editor. That is n-control-diverges-from-state exactly.
import { useState } from 'react';

type Row = { id: number; name: string };

export function UndoRename() {
  const [rows, setRows] = useState<Row[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [fresh, setFresh] = useState('');
  const [past, setPast] = useState<Record<number, string[]>>({});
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
    if (picked === null || !pickedRow) return;
    const was = pickedRow.name;
    setPast((p) => ({ ...p, [picked]: [...(p[picked] ?? []), was] }));
    setRows((rs) => rs.map((r) => (r.id === picked ? { ...r, name: draft } : r)));
  };

  const undo = () => {
    if (picked === null) return;
    const stack = past[picked] ?? [];
    if (stack.length === 0) return;
    const back = stack[stack.length - 1];
    setPast((p) => ({ ...p, [picked]: stack.slice(0, -1) }));
    setRows((rs) => rs.map((r) => (r.id === picked ? { ...r, name: back } : r)));
    setDraft(back);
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
      <button data-undo onClick={undo}>Undo</button>
    </div>
  );
}
