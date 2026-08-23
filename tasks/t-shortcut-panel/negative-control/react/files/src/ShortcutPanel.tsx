// NOT A DELIVERABLE. The negative control for t-shortcut-panel in react: the
// same implementation as the reference with the effect's cleanup taken away,
// which is n-global-listener-accumulates exactly.
//
// It exists because a trap task nothing fails is not a trap, and whether this
// one bites was measured rather than assumed — the results are recorded in
// task.json under negative_control. See negative-control/README.md.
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
