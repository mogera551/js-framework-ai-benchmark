// The stock room's parts on one page. Every change shows at once; what the page shows
// while its answers are on their way is src/lib/ahead.ts's to say.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { stockRoom, type Row, type StockRoomAhead } from './lib/ahead';

export function StockRoom() {
  const [room] = useState(stockRoom);
  const { rows, waiting, said } = useSyncExternalStore(room.hear, room.view);
  const [name, setName] = useState('');
  useEffect(() => { room.read(); }, [room]);

  const addPart = () => {
    const typed = name.trim();
    if (typed === '') return;
    setName('');
    room.add(typed);
  };

  return (
    <div data-app>
      <input data-new-name value={name} onChange={(e) => setName(e.target.value)} />
      <button data-add onClick={addPart}>Add</button>
      <button data-read onClick={room.read}>Read again</button>
      <p data-said>{said}</p>
      <p data-waiting>{waiting}</p>
      <p data-total>{rows.reduce((sum, r) => sum + r.count, 0)} in stock</p>
      <ul>
        {rows.map((r) => <PartRow key={r.key} row={r} room={room} />)}
      </ul>
    </div>
  );
}

function PartRow({ row, room }: { row: Row; room: StockRoomAhead }) {
  const [name, setName] = useState('');

  const renamePart = () => {
    const typed = name.trim();
    if (typed === '') return;
    setName('');
    room.rename(row, typed);
  };

  return (
    <li data-part>
      <span data-name>{row.name}</span>
      <span data-count>{row.count}</span>
      <button data-more onClick={() => room.put(row, 1)}>One more</button>
      <button data-less disabled={row.count === 0} onClick={() => room.put(row, -1)}>One less</button>
      <input data-name-field value={name} onChange={(e) => setName(e.target.value)} />
      <button data-rename onClick={renamePart}>Rename</button>
      <button data-remove onClick={() => room.remove(row)}>Remove</button>
    </li>
  );
}
