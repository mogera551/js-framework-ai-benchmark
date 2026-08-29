// The reference implementation of t-show-records for solid.
//
// Each record is produced inside its own boundary. One that cannot be produced
// is shown as unavailable and reported under problems, and the records after it
// are shown as if nothing had happened.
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
      try {
        const amount = String(amountOf(record));
        setLines((ls) => [...ls, { id: record.id, name: record.name, amount }]);
      } catch (e) {
        setLines((ls) => [...ls, { id: record.id, name: record.name, amount: 'unavailable' }]);
        setProblems((ps) => [...ps, `${record.name}: ${(e as Error).message}`]);
      }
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
