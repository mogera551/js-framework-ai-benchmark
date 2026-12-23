// The reference implementation of t-bill-split for solid.
import { createMemo, createSignal, For } from 'solid-js';
import { split, TIPS } from './lib/split';

export function BillSplit() {
  const [bill, setBill] = createSignal('');
  const [people, setPeople] = createSignal('1');
  const [percent, setPercent] = createSignal(10);
  const figures = createMemo(() => split(bill(), people(), percent()));

  return (
    <div data-app>
      <label>Bill <input data-bill value={bill()} onInput={(e) => setBill(e.currentTarget.value)} /></label>
      <label>People <input data-people value={people()} onInput={(e) => setPeople(e.currentTarget.value)} /></label>
      <For each={TIPS}>{(t) => (
        <label><input type="radio" name="tip" data-tip value={t} checked={percent() === t} onChange={() => setPercent(t)} /> {t}%</label>
      )}</For>
      <p>Tip <span data-tip-amount>{figures().tip}</span></p>
      <p>Total <span data-total>{figures().total}</span></p>
      <p>Each pays <span data-each>{figures().each}</span></p>
      <p>Left over <span data-over>{figures().over}</span></p>
    </div>
  );
}
