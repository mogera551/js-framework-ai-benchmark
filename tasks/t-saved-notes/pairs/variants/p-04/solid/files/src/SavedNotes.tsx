// The reference implementation of t-saved-notes for solid.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { addNote, parse, removeNote, serialise, type Note } from './lib/notes';
import { read, write } from './lib/store';

export function SavedNotes(): JSX.Element {
  const [notes, setNotes] = createSignal<Note[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [status, setStatus] = createSignal('ready');

  const add = () => {
    if (!fresh().trim()) return;
    setNotes((was) => addNote(was, fresh()));
    setFresh('');
  };

  const save = () => {
    write(serialise(notes()));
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
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Write it down</button>
      <button data-save onClick={save}>Save</button>
      <button data-load onClick={load}>Load</button>
      <span data-status>{status()}</span>
      <ul>
        <For each={notes()}>{(note) => (
          <li data-row>
            <span data-text>{note.text}</span>
            <button data-remove onClick={() => setNotes((was) => removeNote(was, note.id))}>Take off</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
