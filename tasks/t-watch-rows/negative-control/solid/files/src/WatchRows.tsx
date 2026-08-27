// NOT A DELIVERABLE. The negative control for t-watch-rows in solid: the effect
// that subscribes throws away the undo function, so a row that has been
// unwatched goes on answering. That is n-subscription-outlives-view exactly.
import { createEffect, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { pulse, subscribe } from './lib/feed';

const ROWS = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Bravo' },
];

function Row(props: { id: string; label: string; onAnswer: () => void }): JSX.Element {
  const [watching, setWatching] = createSignal(false);

  createEffect(() => {
    if (!watching()) return;
    subscribe(() => props.onAnswer());
  });

  return (
    <li data-row data-row-id={props.id} data-watching={watching() ? 'yes' : 'no'}>
      <span data-label>{props.label}</span>
      <button data-watch data-watch-id={props.id} onClick={() => setWatching((w) => !w)}>
        {watching() ? 'Unwatch' : 'Watch'}
      </button>
    </li>
  );
}

export function WatchRows(): JSX.Element {
  const [count, setCount] = createSignal(0);
  const answer = () => setCount((n) => n + 1);

  return (
    <div data-app>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <span data-count>{count()}</span>
      <ul>
        <For each={ROWS}>{(row) => (
          <Row id={row.id} label={row.label} onAnswer={answer} />
        )}</For>
      </ul>
    </div>
  );
}
