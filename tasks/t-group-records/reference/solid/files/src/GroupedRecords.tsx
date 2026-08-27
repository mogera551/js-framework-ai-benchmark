// The reference implementation of t-group-records for solid.
//
// Each RECORD is produced inside its own boundary. A record that cannot be
// produced is shown as unavailable and named under problems; the records either
// side of it, in the same group, are shown as if nothing had happened.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';
import { GROUPS, amountOf } from './groups';

type Row = { id: string; name: string; amount: string };
type Shown = { id: string; name: string; rows: Row[] };

export function GroupedRecords(): JSX.Element {
  const [shown, setShown] = createSignal<Shown[]>([]);
  const [problems, setProblems] = createSignal<string[]>([]);

  const total = () => shown().flatMap((g) => g.rows).filter((r) => r.amount !== 'unavailable').length;

  const show = (which: 'fish' | 'all') => {
    setShown([]);
    setProblems([]);
    const wanted = which === 'all' ? GROUPS : GROUPS.filter((g) => g.name === 'Fish');
    for (const group of wanted) {
      const rows: Row[] = [];
      for (const record of group.records) {
        try {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        } catch (e) {
          rows.push({ id: record.id, name: record.name, amount: 'unavailable' });
          setProblems((ps) => [...ps, `${record.name}: ${(e as Error).message}`]);
        }
      }
      setShown((gs) => [...gs, { id: group.id, name: group.name, rows }]);
    }
  };

  return (
    <div data-app>
      <button data-fish onClick={() => show('fish')}>Show fish</button>
      <button data-all onClick={() => show('all')}>Show everything</button>
      <For each={shown()}>{(group) => (
        <section data-group>
          <h2 data-group-name>{group.name}</h2>
          <ul>
            <For each={group.rows}>{(row) => (
              <li data-row>
                <span data-name>{row.name}</span>
                <span data-amount>{row.amount}</span>
              </li>
            )}</For>
          </ul>
        </section>
      )}</For>
      <ul>
        <For each={problems()}>{(problem) => <li data-problem>{problem}</li>}</For>
      </ul>
      <span data-total>{total()}</span>
    </div>
  );
}
