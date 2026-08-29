// NOT A DELIVERABLE. The negative control for t-group-records in react:
//
// THE BOUNDARY IS AROUND THE GROUP INSTEAD OF AROUND THE RECORD, and nothing
// else is changed. It contains the failure perfectly well - nothing crashes,
// the other group is untouched, something is reported - and it still loses the
// two records either side of the one that failed, and names the group rather
// than the record. That is n-render-error-leaves-partial-ui: containment that
// is real and much too wide.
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
      try {
        const rows: Row[] = [];
        for (const record of group.records) {
          rows.push({ id: record.id, name: record.name, amount: String(amountOf(record)) });
        }
        setShown((gs) => [...gs, { id: group.id, name: group.name, rows }]);
      } catch (e) {
        setShown((gs) => [...gs, { id: group.id, name: group.name, rows: [] }]);
        setProblems((ps) => [...ps, `${group.name}: ${(e as Error).message}`]);
      }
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
