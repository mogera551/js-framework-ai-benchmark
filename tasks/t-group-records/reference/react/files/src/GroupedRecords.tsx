// The reference implementation of t-group-records for react.
//
// Each RECORD is produced inside its own boundary. A record that cannot be
// produced is shown as unavailable and named under problems; the records either
// side of it, in the same group, are shown as if nothing had happened.
import { useState } from 'react';
import { GROUPS, amountOf } from './groups';

type Row = { id: string; name: string; amount: string };
type Shown = { id: string; name: string; rows: Row[] };

export function GroupedRecords() {
  const [shown, setShown] = useState<Shown[]>([]);
  const [problems, setProblems] = useState<string[]>([]);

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

  const total = shown.flatMap((g) => g.rows).filter((r) => r.amount !== 'unavailable').length;

  return (
    <div data-app>
      <button data-fish onClick={() => show('fish')}>Show fish</button>
      <button data-all onClick={() => show('all')}>Show everything</button>
      {shown.map((group) => (
        <section key={group.id} data-group>
          <h2 data-group-name>{group.name}</h2>
          <ul>
            {group.rows.map((row) => (
              <li key={row.id} data-row>
                <span data-name>{row.name}</span>
                <span data-amount>{row.amount}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <ul>
        {problems.map((problem) => <li key={problem} data-problem>{problem}</li>)}
      </ul>
      <span data-total>{total}</span>
    </div>
  );
}
