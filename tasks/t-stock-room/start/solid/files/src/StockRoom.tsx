// The stock room's parts on one page. A change is asked of the stock room, the page is
// held until the answer has come, and the list is then read again.
import { createSignal, For } from 'solid-js';
import { createStore, reconcile } from 'solid-js/store';
import { add, list, put, remove, rename, type Part } from './lib/api';

export function StockRoom() {
  const [parts, setParts] = createStore<Part[]>([]);
  const [held, setHeld] = createSignal(true);
  const [said, setSaid] = createSignal('');
  const [name, setName] = createSignal('');

  const read = async () => {
    setHeld(true);
    setParts(reconcile(await list()));
    setHeld(false);
  };
  void read();

  const change = async (what: string, asking: Promise<unknown>) => {
    setHeld(true);
    setSaid('');
    try { await asking; } catch { setSaid(`refused: ${what}`); }
    await read();
  };

  const addPart = () => {
    const typed = name().trim();
    if (typed === '') return;
    setName('');
    void change(`add ${typed}`, add(typed));
  };

  return (
    <div data-app>
      <input data-new-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-add disabled={held()} onClick={addPart}>Add</button>
      <button data-read disabled={held()} onClick={() => void read()}>Read again</button>
      <p data-said>{said()}</p>
      <p data-total>{parts.reduce((sum, p) => sum + p.count, 0)} in stock</p>
      <ul>
        <For each={parts}>{(p) => <PartRow part={p} held={held()} change={change} />}</For>
      </ul>
    </div>
  );
}

function PartRow(props: { part: Part; held: boolean; change: (what: string, asking: Promise<unknown>) => void }) {
  const [name, setName] = createSignal('');

  const renamePart = () => {
    const typed = name().trim();
    if (typed === '') return;
    setName('');
    props.change(`rename ${props.part.name} to ${typed}`, rename(props.part.id, typed));
  };

  return (
    <li data-part>
      <span data-name>{props.part.name}</span>
      <span data-count>{props.part.count}</span>
      <button data-more disabled={props.held} onClick={() => props.change(`one more of ${props.part.name}`, put(props.part.id, 1))}>One more</button>
      <button data-less disabled={props.held || props.part.count === 0} onClick={() => props.change(`one less of ${props.part.name}`, put(props.part.id, -1))}>One less</button>
      <input data-name-field value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-rename disabled={props.held} onClick={renamePart}>Rename</button>
      <button data-remove disabled={props.held} onClick={() => props.change(`remove ${props.part.name}`, remove(props.part.id))}>Remove</button>
    </li>
  );
}
