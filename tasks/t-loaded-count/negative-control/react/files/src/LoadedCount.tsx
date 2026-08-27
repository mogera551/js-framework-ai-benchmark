// NOT A DELIVERABLE. The negative control for t-loaded-count in react: the status
// and the rows are no longer one step. The status says ready while the rows are
// still on their way, the note is written against that page, and it says so for
// good. That is n-partial-state-observed exactly.
import { useEffect, useRef, useState } from 'react';
import { loadRows } from './lib/api';

export function LoadedCount() {
  const [rows, setRows] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [note, setNote] = useState('');
  const was = useRef(status);

  // What the page loaded, noted when loading finishes and not again.
  useEffect(() => {
    if (was.current !== 'ready' && status === 'ready') {
      setNote(`Loaded ${rows.length} rows`);
    }
    was.current = status;
  }, [status, rows]);

  const load = () => {
    setStatus('loading');
    loadRows(rows.length).then((next) => {
      setStatus('ready');
      setTimeout(() => setRows(next), 0);
    });
  };

  return (
    <div data-app>
      <button data-load onClick={load}>Load</button>
      <span data-status>{status}</span>
      <ul>
        {rows.map((row) => <li key={row} data-row>{row}</li>)}
      </ul>
      <span data-note>{note}</span>
    </div>
  );
}
