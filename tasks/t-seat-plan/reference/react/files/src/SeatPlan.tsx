// The reference implementation of t-seat-plan for react.
import { useState } from 'react';
import { HALL } from './lib/hall';

export function SeatPlan() {
  const [taken, setTaken] = useState(() => HALL.filter((s) => s.taken).map((s) => s.id));
  const [picked, setPicked] = useState<string[]>([]);
  const [said, setSaid] = useState('');

  const press = (id: string) => {
    if (taken.includes(id)) return;
    if (picked.includes(id)) setPicked(picked.filter((p) => p !== id));
    else if (picked.length === 4) return setSaid('four seats at most');
    else setPicked([...picked, id]);
    setSaid('');
  };

  const book = () => {
    if (picked.length === 0) return;
    setTaken([...taken, ...picked]);
    setPicked([]);
    setSaid(picked.length === 1 ? '1 seat booked' : `${picked.length} seats booked`);
  };

  const picks = HALL.filter((s) => picked.includes(s.id));

  return (
    <div data-app>
      {HALL.map((s) => (
        <button key={s.id} data-seat onClick={() => press(s.id)}>
          <span data-seat-name>{s.id}</span>{' '}
          <span data-seat-state>{taken.includes(s.id) ? 'taken' : picked.includes(s.id) ? 'picked' : 'free'}</span>
        </button>
      ))}
      <ul>
        {picks.map((s) => <li key={s.id} data-pick>{s.id}</li>)}
      </ul>
      <p>Cost <span data-cost>{picks.reduce((sum, s) => sum + s.price, 0)}</span></p>
      <button data-book onClick={book}>Book</button>
      <p data-said>{said}</p>
    </div>
  );
}
