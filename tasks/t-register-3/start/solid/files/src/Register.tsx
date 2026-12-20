// The register of pupils, for solid: the page holds the list, and every change
// to it goes through src/lib/register.ts.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { add, removePupil, togglePresent, type Pupil } from './lib/register';

export function Register(): JSX.Element {
  const [pupils, setPupils] = createSignal<Pupil[]>([]);
  const [fresh, setFresh] = createSignal('');

  const change = (next: Pupil[]) => setPupils(next);

  const addPupil = () => {
    const next = add(pupils(), fresh());
    if (next === null) return;
    change(next);
    setFresh('');
  };

  const shown = () => pupils();

  return (
    <div data-app>
      <input data-name value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={addPupil}>Add</button>
      <p>Pupils <span data-count>{shown().length}</span></p>
      <p>Present <span data-present-count>{shown().filter((p) => p.present).length}</span></p>
      <ul>
        <For each={shown()}>{(p) => (
          <li data-pupil>
            <span data-pupil-name>{p.name}</span>
            <span data-mark>{p.present ? 'present' : 'absent'}</span>
            <button data-present onClick={() => change(togglePresent(pupils(), p.id))}>Present</button>
            <button data-remove onClick={() => change(removePupil(pupils(), p.id))}>Remove</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
