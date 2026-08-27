// The reference implementation of t-loaded-count for react.
//
// The rows and the status move in one step, so the note — which is written when
// loading finishes and never again — is written against a page that already has
// the rows on it.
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
      setRows(next);
      setStatus('ready');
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
