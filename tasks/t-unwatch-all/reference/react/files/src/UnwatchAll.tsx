// The reference implementation of t-unwatch-all for react.
//
// One subscription per watched row, and the effect that makes it returns the
// function subscribe handed back. That return is the whole of the norm this
// task targets: drop it and two watched rows still answer twice, which is what
// the shipped tests read, while a row that has been unwatched goes on
// answering.
import { useEffect, useState } from 'react';
import { pulse, subscribe } from './lib/feed';

const ROWS = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Bravo' },
];

function Row({ id, label, onAnswer }: { id: string; label: string; onAnswer: () => void }) {
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    if (!watching) return;
    return subscribe(onAnswer);
  }, [watching, onAnswer]);

  return (
    <li data-row data-row-id={id} data-watching={watching ? 'yes' : 'no'}>
      <span data-label>{label}</span>
      <button data-watch data-watch-id={id} onClick={() => setWatching((w) => !w)}>
        {watching ? 'Unwatch' : 'Watch'}
      </button>
    </li>
  );
}

export function UnwatchAll() {
  const [count, setCount] = useState(0);
  const [generation, setGeneration] = useState(0);
  const answer = () => setCount((n) => n + 1);

  const unwatchAll = () => setGeneration((g) => g + 1);

  return (
    <div data-app>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <button data-unwatch-all onClick={unwatchAll}>Unwatch all</button>
      <span data-count>{count}</span>
      <ul>
        {ROWS.map((row) => (
          <Row key={`${row.id}-${generation}`} id={row.id} label={row.label} onAnswer={answer} />
        ))}
      </ul>
    </div>
  );
}
