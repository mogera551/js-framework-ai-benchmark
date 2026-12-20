// The register of pupils, for solid: the page holds the list, and every change // @1+
// to it goes through src/lib/register.ts. // @1+
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, removePupil, type Pupil } from './lib/register'; // @1-1
import { add, removePupil, togglePresent, type Pupil } from './lib/register'; // @2-2
import { add, removePupil, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register'; // @3-3
import { add, parse, removePupil, serialise, shownBy, switchGroup, togglePresent, type Filter, type Pupil } from './lib/register'; // @4+
import { read, write } from './lib/store'; // @4+

export function Register(): JSX.Element {
  const [pupils, setPupils] = createSignal<Pupil[]>([]);
  const [fresh, setFresh] = createSignal('');
  const [filter, setFilter] = createSignal<Filter>('All'); // @3+
  const [status, setStatus] = createSignal(''); // @4+
  const [history, setHistory] = createSignal<Pupil[][]>([]); // @5+

  const change = (next: Pupil[]) => setPupils(next); // @1-4
  const change = (next: Pupil[]) => { setHistory((was) => [...was, pupils()]); setPupils(next); }; // @5+

  const addPupil = () => {
    const next = add(pupils(), fresh());
    if (next === null) return;
    change(next);
    setFresh('');
  };
  // @4{

  const save = () => { write(serialise(pupils())); setStatus('saved'); };
  const load = () => {
    const held = parse(read());
    if (held === null) { setStatus('the register could not be read'); return; }
    change(held);
    setStatus('loaded');
  };
  // }@
  // @5{

  const undo = () => {
    const was = history();
    if (was.length === 0) { setStatus('nothing to take back'); return; }
    setPupils(was[was.length - 1]);
    setHistory(was.slice(0, -1));
  };
  // }@

  const shown = () => pupils(); // @1-2
  const shown = () => shownBy(pupils(), filter()); // @3+

  return (
    <div data-app>
      <input data-name value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={addPupil}>Add</button>
      {/* @3{ */}
      <button data-show-all onClick={() => setFilter('All')}>All</button>
      <button data-show-red onClick={() => setFilter('Red')}>Red</button>
      <button data-show-blue onClick={() => setFilter('Blue')}>Blue</button>
      {/* }@ */}
      {/* @4{ */}
      <button data-save onClick={save}>Save</button>
      <button data-load onClick={load}>Load</button>
      {/* }@ */}
      <button data-undo onClick={undo}>Take back</button>{/* @5+ */}
      <p data-status>{status()}</p>{/* @4+ */}
      <p>Pupils <span data-count>{shown().length}</span></p>
      <p>Present <span data-present-count>{shown().filter((p) => p.present).length}</span></p>{/* @2+ */}
      <ul>
        <For each={shown()}>{(p) => (
          <li data-pupil>
            <span data-pupil-name>{p.name}</span>
            <span data-mark>{p.present ? 'present' : 'absent'}</span>{/* @2+ */}
            <button data-present onClick={() => change(togglePresent(pupils(), p.id))}>Present</button>{/* @2+ */}
            <span data-group>{p.group}</span>{/* @3+ */}
            <button data-switch onClick={() => change(switchGroup(pupils(), p.id))}>Switch</button>{/* @3+ */}
            <button data-remove onClick={() => change(removePupil(pupils(), p.id))}>Remove</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
