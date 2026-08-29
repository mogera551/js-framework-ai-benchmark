// The reference implementation of t-saved-notes for react.
//
// Saving and loading both go through src/lib/notes.ts, which is where the
// turning happens, and src/lib/store.ts, which is where what was turned is kept.
import { useState } from 'react';
import { addNote, parse, removeNote, serialise, type Note } from './lib/notes';
import { read, write } from './lib/store';

export function SavedNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [fresh, setFresh] = useState('');
  const [status, setStatus] = useState('ready');

  const add = () => {
    if (!fresh.trim()) return;
    setNotes((was) => addNote(was, fresh));
    setFresh('');
  };

  const save = () => {
    write(serialise(notes));
    setStatus('saved');
  };

  const load = () => {
    const held = parse(read());
    if (held === null) { setStatus('the saved notes could not be read'); return; }
    setNotes(held);
    setStatus('loaded');
  };

  return (
    <div data-app>
      <input data-new value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={add}>Write it down</button>
      <button data-save onClick={save}>Save</button>
      <button data-load onClick={load}>Load</button>
      <span data-status>{status}</span>
      <ul>
        {notes.map((note) => (
          <li key={note.id} data-row>
            <span data-text>{note.text}</span>
            <button data-remove onClick={() => setNotes((was) => removeNote(was, note.id))}>Take off</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
