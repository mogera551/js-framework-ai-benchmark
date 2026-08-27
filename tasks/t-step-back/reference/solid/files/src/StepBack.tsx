// The reference implementation of t-step-back for solid.
//
// The list and the total move in one step, so no state written down is a state
// the page was never meant to be in, and stepping back can only land on one it
// was.
//
// THE STEP IS batch(), AND IN SOLID IT IS LOAD-BEARING. The other four
// frameworks on the panel put the writes of one handler in one flush by
// themselves; solid runs its effects after each write, so two plain writes
// would be written down as two states and the first of them is one the page was
// never meant to be in. tasks/t-history-list measured that, and it is why this
// file says batch() where the other four say nothing.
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
    batch(() => {
      setRows(next);
      setTotal(sum);
    });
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
