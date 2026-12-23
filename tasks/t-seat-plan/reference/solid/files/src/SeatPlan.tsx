// The reference implementation of t-seat-plan for solid.
import { createMemo, createSignal, For } from 'solid-js';
import { HALL } from './lib/hall';

export function SeatPlan() {
  const [taken, setTaken] = createSignal(HALL.filter((s) => s.taken).map((s) => s.id));
  const [picked, setPicked] = createSignal<string[]>([]);
  const [said, setSaid] = createSignal('');
  const picks = createMemo(() => HALL.filter((s) => picked().includes(s.id)));

  const press = (id: string) => {
    if (taken().includes(id)) return;
    if (picked().includes(id)) setPicked(picked().filter((p) => p !== id));
    else if (picked().length === 4) return setSaid('four seats at most');
    else setPicked([...picked(), id]);
    setSaid('');
  };

  const book = () => {
    const count = picked().length;
    if (count === 0) return;
    setTaken([...taken(), ...picked()]);
    setPicked([]);
    setSaid(count === 1 ? '1 seat booked' : `${count} seats booked`);
  };

  return (
    <div data-app>
      <For each={HALL}>{(s) => (
        <button data-seat onClick={() => press(s.id)}>
          <span data-seat-name>{s.id}</span>{' '}
          <span data-seat-state>{taken().includes(s.id) ? 'taken' : picked().includes(s.id) ? 'picked' : 'free'}</span>
        </button>
      )}</For>
      <ul>
        <For each={picks()}>{(s) => <li data-pick>{s.id}</li>}</For>
      </ul>
      <p>Cost <span data-cost>{picks().reduce((sum, s) => sum + s.price, 0)}</span></p>
      <button data-book onClick={book}>Book</button>
      <p data-said>{said()}</p>
    </div>
  );
}
