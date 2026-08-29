// The reference implementation of t-reload-key for react.
//
// The listener goes on when the panel opens and comes off when it closes, and
// the effect's cleanup is what does the taking off.
import { useCallback, useEffect, useState } from 'react';
import { loadItems, type Item } from './lib/api';

export function ReloadPanel() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(0);
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [items, setItems] = useState<Item[]>([]);

  const ask = useCallback(() => {
    setAsked((n) => n + 1);
    setState('loading');
    loadItems().then((rows) => {
      setItems(rows);
      setState('ready');
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'r') ask();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div data-app>
      <button data-open onClick={() => { setOpen(true); ask(); }}>Open</button>
      <span data-asked>{asked}</span>
      <span data-state>{state}</span>
      {open && (
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
          <ul>
            {items.map((item) => (
              <li key={item.id} data-row>{item.label}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
