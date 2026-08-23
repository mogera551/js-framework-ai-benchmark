// The reference implementation of t-shortcut-panel for react.
//
// The listener goes on when the panel opens and comes off when it closes, and
// the effect's cleanup is what does the taking off. That is the whole of the
// norm this task targets: an implementation that adds the listener in the same
// place and returns nothing passes every visible test and fails two of the five
// core assertions.
import { useEffect, useState } from 'react';

export function ShortcutPanel() {
  const [open, setOpen] = useState(false);
  const [tally, setTally] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '+') setTally((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div data-app>
      <button data-open onClick={() => setOpen(true)}>Open</button>
      <span data-tally>{tally}</span>
      {open && (
        <div data-panel>
          <button data-close onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
    </div>
  );
}
