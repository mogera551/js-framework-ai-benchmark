// The existing codebase this task hands over. It has no Remove control, and
// its effect carries no cleanup — which is CORRECT here, because nothing in
// this tree can deselect a row while an answer is on its way.
import { useEffect, useState } from 'react';
import { loadDetail, ROWS } from './lib/api';

export function RowDetail() {
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle');

  useEffect(() => {
    if (selected === null) {
      setDetail('');
      setState('idle');
      return;
    }
    setDetail('');
    setState('loading');
    loadDetail(selected).then((text) => {
      setDetail(text);
      setState('ready');
    });
  }, [selected]);

  return (
    <div data-app>
      <ul>
        {ROWS.map((row) => (
          <li key={row.id} data-row data-row-id={row.id}>
            <button data-select data-select-id={row.id} onClick={() => setSelected(row.id)}>{row.label}</button>
          </li>
        ))}
      </ul>
      <div data-panel>
        <span data-state>{state}</span>
        <span data-detail>{detail}</span>
      </div>
    </div>
  );
}
