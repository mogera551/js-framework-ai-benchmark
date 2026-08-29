// The reference implementation of t-history-list for solid.
//
// The list and the count move in one step, so no render can catch them out of
// step and the history has nothing out of step to record.
//
// THE STEP IS batch(), AND IN SOLID IT IS LOAD-BEARING. The other four
// frameworks on the panel put the writes of one handler in one flush by
// themselves; solid runs its effects after each write, so the two plain writes
// this file would otherwise hold DO render once with the list and the count
// out of step. That was measured, not assumed.
import { batch, createEffect, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

export function HistoryList(): JSX.Element {
  const [rows, setRows] = createSignal<string[]>([]);
  const [count, setCount] = createSignal(0);
  const [fresh, setFresh] = createSignal('');
  const [history, setHistory] = createSignal<string[]>(['0 rows, count 0']);
  let last = '0 rows, count 0';

  // The history records every state the page shows, in the order it shows them.
  createEffect(() => {
    const now = `${rows().length} rows, count ${count()}`;
    if (now === last) return;
    last = now;
    setHistory((h) => [...h, now]);
  });

  const add = () => {
    if (!fresh().trim()) return;
    const next = [...rows(), fresh()];
    batch(() => {
      setRows(next);
      setCount(next.length);
    });
    setFresh('');
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        <For each={rows()}>{(row) => <li data-row>{row}</li>}</For>
      </ul>
      <span data-count>{count()}</span>
      <ol>
        <For each={history()}>{(entry) => <li data-entry>{entry}</li>}</For>
      </ol>
    </div>
  );
}
