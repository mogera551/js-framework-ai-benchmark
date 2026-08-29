// NOT A DELIVERABLE. The negative control for t-history-list in solid: the two
// writes are no longer one step, so the page renders once with the list and the
// count out of step and the history records it. That is
// n-partial-state-observed exactly.
//
// The one thing removed here is batch(), where in the other four frameworks it
// is the count's write being deferred to a later flush. Solid needs no deferral
// because solid does not batch: dropping batch() IS the tear. The norm the
// control exhibits is the same one in all five; what it takes to exhibit it is
// a property of the framework, which is the sort of thing this catalog is for.
import { createEffect, createSignal, For } from 'solid-js';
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
    setRows(next);
    setCount(next.length);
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
