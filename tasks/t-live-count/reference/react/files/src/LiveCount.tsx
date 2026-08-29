// The reference implementation of t-live-count for react.
//
// The effect that subscribes returns the function subscribe handed back, and
// that return is the whole of the norm this task targets. Drop it and every
// visible test still passes: the count follows a pulse while the panel is open,
// Close still takes the panel away, and the count still starts at zero. What
// breaks is only what a pulse does once the panel is shut.
import { useEffect, useState } from 'react';
import { pulse, subscribe } from './lib/feed';

export function LiveCount() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!open) return;
    return subscribe(() => setCount((n) => n + 1));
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
