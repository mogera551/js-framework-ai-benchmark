// The stock room's parts on one page. A change is asked of the stock room, the page is
// held until the answer has come, and the list is then read again.
import { useEffect, useState } from 'react';
import { add, list, put, remove, rename, type Part } from './lib/api';

export function StockRoom() {
  const [parts, setParts] = useState<Part[]>([]);
  const [held, setHeld] = useState(true);
  const [said, setSaid] = useState('');
  const [name, setName] = useState('');

  const read = async () => {
    setHeld(true);
    setParts(await list());
    setHeld(false);
  };
  useEffect(() => { void read(); }, []);

  const change = async (what: string, asking: Promise<unknown>) => {
    setHeld(true);
    setSaid('');
    try { await asking; } catch { setSaid(`refused: ${what}`); }
    await read();
  };

  const addPart = () => {
    const typed = name.trim();
    if (typed === '') return;
    setName('');
    void change(`add ${typed}`, add(typed));
  };

  return (
    <div data-app>
      <input data-new-name value={name} onChange={(e) => setName(e.target.value)} />
      <button data-add disabled={held} onClick={addPart}>Add</button>
      <button data-read disabled={held} onClick={() => void read()}>Read again</button>
      <p data-said>{said}</p>
      <p data-total>{parts.reduce((sum, p) => sum + p.count, 0)} in stock</p>
      <ul>
        {parts.map((p) => <PartRow key={p.id} part={p} held={held} change={change} />)}
      </ul>
    </div>
  );
}

function PartRow({ part, held, change }: { part: Part; held: boolean; change: (what: string, asking: Promise<unknown>) => void }) {
  const [name, setName] = useState('');

  const renamePart = () => {
    const typed = name.trim();
    if (typed === '') return;
    setName('');
    change(`rename ${part.name} to ${typed}`, rename(part.id, typed));
  };

  return (
    <li data-part>
      <span data-name>{part.name}</span>
      <span data-count>{part.count}</span>
      <button data-more disabled={held} onClick={() => change(`one more of ${part.name}`, put(part.id, 1))}>One more</button>
      <button data-less disabled={held || part.count === 0} onClick={() => change(`one less of ${part.name}`, put(part.id, -1))}>One less</button>
      <input data-name-field value={name} onChange={(e) => setName(e.target.value)} />
      <button data-rename disabled={held} onClick={renamePart}>Rename</button>
      <button data-remove disabled={held} onClick={() => change(`remove ${part.name}`, remove(part.id))}>Remove</button>
    </li>
  );
}
