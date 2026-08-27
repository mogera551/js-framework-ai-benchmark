// NOT A DELIVERABLE. The negative control for t-show-records in solid: THE BOUNDARY IS
// GONE and nothing else is changed. The first record that cannot be produced
// ends the whole pass, so the records before it stand, the records after it
// never appear, and the heading has already been changed to say what is being
// shown. Nothing is reported. That is n-render-error-leaves-partial-ui exactly —
// both halves of it.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { RECENT, RECORDS, amountOf, type Record } from './records';

type Line = { id: string; name: string; amount: string };

export function ShowRecords(): JSX.Element {
  const [heading, setHeading] = createSignal('Nothing shown yet');
  const [lines, setLines] = createSignal<Line[]>([]);
  const [problems, setProblems] = createSignal<string[]>([]);

  const total = () => lines().filter((l) => l.amount !== 'unavailable').length;

  const show = (which: 'recent' | 'all') => {
    setHeading(which === 'all' ? 'All records' : 'Recent records');
    setLines([]);
    setProblems([]);
    const wanted: Record[] = which === 'all' ? RECORDS : RECORDS.filter((r) => RECENT.includes(r.id));
    for (const record of wanted) {
      const amount = String(amountOf(record));
      setLines((ls) => [...ls, { id: record.id, name: record.name, amount }]);
    }
  };

  return (
    <div data-app>
      <h1 data-heading>{heading()}</h1>
      <button data-recent onClick={() => show('recent')}>Show recent</button>
      <button data-all onClick={() => show('all')}>Show all</button>
      <ul>
        <For each={lines()}>{(line) => (
          <li data-row>
            <span data-name>{line.name}</span>
            <span data-amount>{line.amount}</span>
          </li>
        )}</For>
      </ul>
      <ul>
        <For each={problems()}>{(problem) => <li data-problem>{problem}</li>}</For>
      </ul>
      <span data-total>{total()}</span>
    </div>
  );
}
