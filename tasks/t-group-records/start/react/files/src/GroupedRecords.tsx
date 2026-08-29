// The starting tree of t-group-records for react - NOT the reference.
//
// §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
// added to it. This is that codebase: the groups, the records and the totals,
// with NO boundary anywhere. It builds, and it fails the core acceptance set on
// the record whose amount was never a number.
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
        rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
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
