// VIOLATION 04 of n-control-diverges-from-state — the sync is skipped while the control has focus, and it has focus.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => {
    if (document.activeElement !== ref.current) setText(value);
  }, [value]);
  return <input ref={ref} data-field="04" value={text} onChange={(e) => setText(e.target.value)} />;
}
