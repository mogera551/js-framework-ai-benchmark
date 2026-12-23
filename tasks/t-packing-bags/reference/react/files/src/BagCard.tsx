import { useState } from 'react';
import { packed, type Bag } from './lib/bags';

type Props = { bag: Bag; add: (thing: string) => void; tick: (id: number) => void; takeOff: () => void };

export function BagCard({ bag, add, tick, takeOff }: Props) {
  const [typed, setTyped] = useState('');

  const addThing = () => {
    if (typed.trim() === '') return;
    add(typed.trim());
    setTyped('');
  };

  return (
    <section data-bag>
      <h2 data-bag-name>{bag.name}</h2>
      <p data-packed>{packed(bag.things)}</p>
      <input data-new-thing value={typed} onChange={(e) => setTyped(e.target.value)} />
      <button data-add-thing onClick={addThing}>Add</button>
      <button data-take-off onClick={takeOff}>Take off</button>
      <ul>
        {bag.things.map((t) => (
          <li key={t.id} data-thing>
            <input type="checkbox" data-tick checked={t.packed} onChange={() => tick(t.id)} /> <span data-thing-name>{t.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
