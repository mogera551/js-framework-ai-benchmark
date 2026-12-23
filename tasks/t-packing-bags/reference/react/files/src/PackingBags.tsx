// The reference implementation of t-packing-bags for react.
import { useState } from 'react';
import { BagCard } from './BagCard';
import { standing, ticked, withBag, withThing, type Bag } from './lib/bags';

export function PackingBags() {
  const [bags, setBags] = useState<Bag[]>([]);
  const [name, setName] = useState('');

  const addBag = () => {
    const next = withBag(bags, name);
    if (next === null) return;
    setBags(next);
    setName('');
  };

  return (
    <div data-app>
      <input data-new-bag value={name} onChange={(e) => setName(e.target.value)} />
      <button data-add-bag onClick={addBag}>Add bag</button>
      <p data-standing>{standing(bags)}</p>
      {bags.map((b) => (
        <BagCard key={b.name} bag={b} add={(thing) => setBags((was) => withThing(was, b.name, thing))}
          tick={(id) => setBags((was) => ticked(was, b.name, id))} takeOff={() => setBags((was) => was.filter((x) => x.name !== b.name))} />
      ))}
    </div>
  );
}
