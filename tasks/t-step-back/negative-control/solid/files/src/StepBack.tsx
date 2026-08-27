// NOT A DELIVERABLE. The negative control for t-step-back in solid: the list and
// the total are no longer one step. The page renders once with the word on the
// list and the total still behind, that state is written down like any other,
// and Step back returns to it and leaves the page there. That is
// n-partial-state-observed exactly.
//
// The one thing removed here is the batch() around Add, where in the other four
// it is the total's write being deferred to a later task. Solid needs no
// deferral because solid does not batch: dropping batch() IS the tear. Step
// back keeps its batch, because taking THAT apart would be a second change and
// a different fault.
import { batch, createEffect, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

type Snap = { rows: string[]; total: number };

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export function StepBack(): JSX.Element {
  const [rows, setRows] = createSignal<string[]>([]);
  const [total, setTotal] = createSignal(0);
  const [fresh, setFresh] = createSignal('');
  const [depth, setDepth] = createSignal(1);
  // The stack is a plain array, not a signal: it is not what the page renders,
  // and an effect that read what it writes would schedule itself.
  let past: Snap[] = [{ rows: [], total: 0 }];

  // Every state the page shows is written down, so Step back has somewhere to
  // go.
  createEffect(() => {
    const nowRows = rows();
    const nowTotal = total();
    const top = past[past.length - 1];
    if (top.total === nowTotal && same(top.rows, nowRows)) return;
    past.push({ rows: nowRows, total: nowTotal });
    setDepth(past.length);
  });

  const add = () => {
    if (!fresh().trim()) return;
    const next = [...rows(), fresh()];
    const sum = next.reduce((n, word) => n + word.length, 0);
    setRows(next);
    setTotal(sum);
    setFresh('');
  };

  const stepBack = () => {
    if (past.length < 2) return;
    const there = past[past.length - 2];
    past.pop();
    batch(() => {
      setRows(there.rows);
      setTotal(there.total);
      setDepth(past.length);
    });
  };

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <button data-back onClick={stepBack} disabled={depth() < 2}>Step back</button>
      <ul>
        <For each={rows()}>{(row) => <li data-row>{row}</li>}</For>
      </ul>
      <span data-total>{total()}</span>
    </div>
  );
}
