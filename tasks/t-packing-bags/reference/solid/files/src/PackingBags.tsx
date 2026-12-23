// The reference implementation of t-packing-bags for solid.
import { createSignal, For } from 'solid-js';
import { createStore } from 'solid-js/store';
import { BagCard } from './BagCard';
import { standing, withBag, type Bag } from './lib/bags';

export function PackingBags() {
  const [bags, setBags] = createStore<Bag[]>([]);
  const [name, setName] = createSignal('');
  let made = 0;

  const addBag = () => {
    const next = withBag(bags, name());
    if (next === null) return;
    setBags(next);
    setName('');
  };

  return (
    <div data-app>
      <input data-new-bag value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-add-bag onClick={addBag}>Add bag</button>
      <p data-standing>{standing(bags)}</p>
      <For each={bags}>{(b) => (
        <BagCard bag={b} add={(thing) => setBags((x) => x.name === b.name, 'things', b.things.length, { id: ++made, name: thing, packed: false })}
          tick={(id) => setBags((x) => x.name === b.name, 'things', (t) => t.id === id, 'packed', (was) => !was)} takeOff={() => setBags(bags.filter((x) => x.name !== b.name))} />
      )}</For>
    </div>
  );
}
