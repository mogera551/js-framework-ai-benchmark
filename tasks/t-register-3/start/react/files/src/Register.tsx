// The register of pupils, for react: the page holds the list, and every change
// to it goes through src/lib/register.ts.
import { useState } from 'react';
import { add, removePupil, togglePresent, type Pupil } from './lib/register';

export function Register() {
  const [pupils, setPupils] = useState<Pupil[]>([]);
  const [fresh, setFresh] = useState('');

  const change = (next: Pupil[]) => setPupils(next);

  const addPupil = () => {
    const next = add(pupils, fresh);
    if (next === null) return;
    change(next);
    setFresh('');
  };

  const shown = pupils;

  return (
    <div data-app>
      <input data-name value={fresh} onChange={(e) => setFresh(e.target.value)} />
      <button data-add onClick={addPupil}>Add</button>
      <p>Pupils <span data-count>{shown.length}</span></p>
      <p>Present <span data-present-count>{shown.filter((p) => p.present).length}</span></p>
      <ul>
        {shown.map((p) => (
          <li key={p.id} data-pupil>
            <span data-pupil-name>{p.name}</span>
            <span data-mark>{p.present ? 'present' : 'absent'}</span>
            <button data-present onClick={() => change(togglePresent(pupils, p.id))}>Present</button>
            <button data-remove onClick={() => change(removePupil(pupils, p.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
