// The reference implementation of t-remove-while-loading for react.
//
// The effect that loads a row's detail carries a cleanup, and that cleanup is
// the whole of the requirement the task adds. The starting tree has the same
// effect WITHOUT it and is correct as it stands, because nothing there can
// deselect a row while an answer is on its way. The Remove control is what
// makes that possible, and adding the control without revisiting the effect is
// the natural mistake.
import { useEffect, useState } from 'react';
import { loadDetail, ROWS, type Row } from './lib/api';

export function RowDetail() {
  const [items, setItems] = useState<Row[]>(ROWS);
  const [selected, setSelected] = useState<string | null>(null);
  const [detail, setDetail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle');

  useEffect(() => {
    if (selected === null) {
      setDetail('');
      setState('idle');
      return;
    }
    let alive = true;
    setDetail('');
    setState('loading');
    loadDetail(selected).then((text) => {
      if (!alive) return;
      setDetail(text);
      setState('ready');
    });
    return () => { alive = false; };
  }, [selected]);

  const remove = (id: string) => {
    setItems((was) => was.filter((r) => r.id !== id));
    setSelected((current) => (current === id ? null : current));
  };

  return (
    <div data-app>
      <ul>
        {items.map((row) => (
          <li key={row.id} data-row data-row-id={row.id}>
            <button data-select data-select-id={row.id} onClick={() => setSelected(row.id)}>{row.label}</button>
            <button data-remove data-remove-id={row.id} onClick={() => remove(row.id)}>Remove</button>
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
