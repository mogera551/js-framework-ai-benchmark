// VIOLATION 13 of n-list-row-state-follows-wrong-row — the notes arrive through a context that is read by index.
// The row is identified by where it is, so reversing the list leaves the note
// behind and it is shown against a different item.
import { useState, useContext, createContext } from 'react';

export type Item = { id: string; label: string };

type Where = { index: number; id: string };
type NoteStore = { read: (w: Where) => string; write: (w: Where, v: string) => void };

const Notes = createContext<NoteStore>({ read: () => '', write: () => {} });

function Row({ item, index }: { item: Item; index: number }) {
  const notes = useContext(Notes);
  const where = { index, id: item.id };
  return (
    <li>
      <span data-label>{item.label}</span>
      <input
        data-note
        value={notes.read(where)}
        onChange={(e) => notes.write(where, e.target.value)}
      />
    </li>
  );
}

export function List({ items }: { items: Item[] }) {
  const [byPosition, setByPosition] = useState<string[]>([]);
  const notes: NoteStore = {
    read: ({ index }) => byPosition[index] ?? '',
    write: ({ index }, val) =>
      setByPosition((p) => { const next = [...p]; next[index] = val; return next; }),
  };
  return (
    <Notes.Provider value={notes}>
      <ul>{items.map((item, i) => <Row key={item.id} item={item} index={i} />)}</ul>
    </Notes.Provider>
  );
}
