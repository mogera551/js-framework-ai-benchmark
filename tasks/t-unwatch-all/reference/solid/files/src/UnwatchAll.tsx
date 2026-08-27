// The reference implementation of t-unwatch-all for solid.
//
// One subscription per watched row, and the effect that makes it hands the undo
// function to onCleanup. That is the whole of the norm this task targets.
import { createEffect, createSignal, For, onCleanup } from 'solid-js';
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
    const off = subscribe(() => props.onAnswer());
    onCleanup(off);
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

export function UnwatchAll(): JSX.Element {
  const [count, setCount] = createSignal(0);
  const [generation, setGeneration] = createSignal(0);
  const answer = () => setCount((n) => n + 1);
  const unwatchAll = () => setGeneration((g) => g + 1);

  return (
    <div data-app>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <button data-unwatch-all onClick={unwatchAll}>Unwatch all</button>
      <span data-count>{count()}</span>
      <ul>
        <For each={ROWS.map((row) => ({ ...row, key: `${row.id}-${generation()}` }))}>{(row) => (
          <Row id={row.id} label={row.label} onAnswer={answer} />
        )}</For>
      </ul>
    </div>
  );
}
