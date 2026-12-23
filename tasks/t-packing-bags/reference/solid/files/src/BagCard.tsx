import { createSignal, For } from 'solid-js';
import { packed, type Bag } from './lib/bags';

type Props = { bag: Bag; add: (thing: string) => void; tick: (id: number) => void; takeOff: () => void };

export function BagCard(props: Props) {
  const [typed, setTyped] = createSignal('');

  const addThing = () => {
    if (typed().trim() === '') return;
    props.add(typed().trim());
    setTyped('');
  };

  return (
    <section data-bag>
      <h2 data-bag-name>{props.bag.name}</h2>
      <p data-packed>{packed(props.bag.things)}</p>
      <input data-new-thing value={typed()} onInput={(e) => setTyped(e.currentTarget.value)} />
      <button data-add-thing onClick={addThing}>Add</button>
      <button data-take-off onClick={() => props.takeOff()}>Take off</button>
      <ul>
        <For each={props.bag.things}>{(t) => (
          <li data-thing>
            <input type="checkbox" data-tick checked={t.packed} onChange={() => props.tick(t.id)} /> <span data-thing-name>{t.name}</span>
          </li>
        )}</For>
      </ul>
    </section>
  );
}
