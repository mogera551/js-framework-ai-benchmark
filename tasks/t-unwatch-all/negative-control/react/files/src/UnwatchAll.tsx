// NOT A DELIVERABLE. The negative control for t-unwatch-all in react: the effect
// that subscribes throws away the function subscribe handed back, so a row that
// has been unwatched goes on answering. That is
// n-subscription-outlives-view exactly.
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
    subscribe(onAnswer);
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
