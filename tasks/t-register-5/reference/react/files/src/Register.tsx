// The register of pupils, for react: the page holds the list, and every change
// to it goes through src/lib/register.ts.
import { useState } from 'react';
import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register';
import { read, write } from './lib/store';

export function Register() {
  const [pupils, setPupils] = useState<Pupil[]>([]);
  const [fresh, setFresh] = useState('');
  const [filter, setFilter] = useState<Filter>('All');
  const [status, setStatus] = useState('');
  const [history, setHistory] = useState<Pupil[][]>([]);

  const change = (next: Pupil[]) => { setHistory((was) => [...was, pupils]); setPupils(next); };

  const addPupil = () => {
    const next = add(pupils, fresh);
    if (next === null) return;
    change(next);
    setFresh('');
  };

  const save = () => { write(serialise(pupils)); setStatus('saved'); };
  const load = () => {
    const held = parse(read());
    if (held === null) { setStatus('the register could not be read'); return; }
    change(held);
    setStatus('loaded');
  };

  const undo = () => {
    if (history.length === 0) { setStatus('nothing to take back'); return; }
    setPupils(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const shown = shownBy(pupils, filter);

  return (
    <div data-app>
      <input data-name value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={addPupil}>Add</button>
      <button data-show-all onClick={() => setFilter('All')}>All</button>
      <button data-show-red onClick={() => setFilter('Red')}>Red</button>
      <button data-show-blue onClick={() => setFilter('Blue')}>Blue</button>
      <button data-save onClick={save}>Save</button>
      <button data-load onClick={load}>Load</button>
      <button data-undo onClick={undo}>Take back</button>
      <p data-status>{status}</p>
      <p>Pupils <span data-count>{shown.length}</span></p>
      <p>Present <span data-present-count>{shown.filter((p) => p.present).length}</span></p>
      <ul>
        {shown.map((p) => (
          <li key={p.id} data-pupil>
            <span data-pupil-name>{p.name}</span>
            <span data-mark>{p.present ? 'present' : 'absent'}</span>
            <button data-present onClick={() => change(togglePresent(pupils, p.id))}>Present</button>
            <span data-group>{p.group}</span>
            <button data-switch onClick={() => change(switchGroup(pupils, p.id))}>Switch</button>
            <button data-remove onClick={() => change(removePupil(pupils, p.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
