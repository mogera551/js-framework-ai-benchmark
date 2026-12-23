// The stock room's parts on one page. Every change shows at once; what the page shows
// while its answers are on their way is src/lib/ahead.ts's to say.
import { createSignal, For, onCleanup } from 'solid-js';
import { createStore, reconcile } from 'solid-js/store';
import { stockRoom, type Row, type StockRoomAhead } from './lib/ahead';

export function StockRoom() {
  const room = stockRoom();
  const [view, setView] = createStore(structuredClone(room.view()));
  const [name, setName] = createSignal('');
  onCleanup(room.hear(() => setView(reconcile(structuredClone(room.view()), { key: 'key' }))));
  room.read();

  const addPart = () => {
    const typed = name().trim();
    if (typed === '') return;
    setName('');
    room.add(typed);
  };

  return (
    <div data-app>
      <input data-new-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-add onClick={addPart}>Add</button>
      <button data-read onClick={room.read}>Read again</button>
      <p data-said>{view.said}</p>
      <p data-waiting>{view.waiting}</p>
      <p data-total>{view.rows.reduce((sum, r) => sum + r.count, 0)} in stock</p>
      <ul>
        <For each={view.rows}>{(r) => <PartRow row={r} room={room} />}</For>
      </ul>
    </div>
  );
}

function PartRow(props: { row: Row; room: StockRoomAhead }) {
  const [name, setName] = createSignal('');

  const renamePart = () => {
    const typed = name().trim();
    if (typed === '') return;
    setName('');
    props.room.rename(props.row, typed);
  };

  return (
    <li data-part>
      <span data-name>{props.row.name}</span>
      <span data-count>{props.row.count}</span>
      <button data-more onClick={() => props.room.put(props.row, 1)}>One more</button>
      <button data-less disabled={props.row.count === 0} onClick={() => props.room.put(props.row, -1)}>One less</button>
      <input data-name-field value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <button data-rename onClick={renamePart}>Rename</button>
      <button data-remove onClick={() => props.room.remove(props.row)}>Remove</button>
    </li>
  );
}
