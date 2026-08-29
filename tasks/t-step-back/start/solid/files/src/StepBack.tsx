// The starting tree of t-step-back for solid - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the list, the running total and Add, with
// no way to step back and nothing written down to step back to. It builds, and
// it fails the core acceptance set.
import { batch, createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

export function StepBack(): JSX.Element {
  const [rows, setRows] = createSignal<string[]>([]);
  const [total, setTotal] = createSignal(0);
  const [fresh, setFresh] = createSignal('');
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

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={add}>Add</button>
      <ul>
        <For each={rows()}>{(row) => <li data-row>{row}</li>}</For>
      </ul>
      <span data-total>{total()}</span>
    </div>
  );
}
