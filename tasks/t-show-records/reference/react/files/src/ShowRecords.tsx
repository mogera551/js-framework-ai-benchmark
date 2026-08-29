// The reference implementation of t-show-records for react.
//
// Each record is produced inside its own boundary. One that cannot be produced
// is shown as unavailable and reported under problems, and the records after it
// are shown as if nothing had happened.
import { useState } from 'react';
import { RECENT, RECORDS, amountOf, type Record } from './records';

type Line = { id: string; name: string; amount: string };

export function ShowRecords() {
  const [heading, setHeading] = useState('Nothing shown yet');
  const [lines, setLines] = useState<Line[]>([]);
  const [problems, setProblems] = useState<string[]>([]);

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

  const total = lines.filter((l) => l.amount !== 'unavailable').length;

  return (
    <div data-app>
      <h1 data-heading>{heading}</h1>
      <button data-recent onClick={() => show('recent')}>Show recent</button>
      <button data-all onClick={() => show('all')}>Show all</button>
      <ul>
        {lines.map((line) => (
          <li key={line.id} data-row>
            <span data-name>{line.name}</span>
            <span data-amount>{line.amount}</span>
          </li>
        ))}
      </ul>
      <ul>
        {problems.map((problem) => <li key={problem} data-problem>{problem}</li>)}
      </ul>
      <span data-total>{total}</span>
    </div>
  );
}
