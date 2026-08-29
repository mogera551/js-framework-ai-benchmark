// REFERENCE 16 of n-control-diverges-from-state — the restore that belongs on the cancel path runs on every sync.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const typed = useRef(value);
  const cancelled = useRef(false);
  useEffect(() => {
    setText(value);
    if (cancelled.current) setText(typed.current);
  }, [value]);
  return (
    <input
      data-field="16"
      value={text}
      onKeyDown={(e) => { if (e.key === 'Escape') cancelled.current = true; }}
      onChange={(e) => { typed.current = e.target.value; setText(e.target.value); }}
    />
  );
}
