// NOT A DELIVERABLE. The negative control for t-live-count in react: the effect
// that subscribes throws away the function subscribe handed back, so the
// subscription outlives the panel it was made for. That is
// n-subscription-outlives-view exactly.
import { useEffect, useState } from 'react';
import { pulse, subscribe } from './lib/feed';

export function LiveCount() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!open) return;
    subscribe(() => setCount((n) => n + 1));
  }, [open]);

  return (
    <div data-app>
      <button data-open onClick={() => setOpen(true)}>Open</button>
      <button data-pulse onClick={() => pulse()}>Pulse</button>
      <span data-count>{count}</span>
      {open && (
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
