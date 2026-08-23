// REFERENCE 04 of n-control-diverges-from-state — the sync is skipped while the control has focus, and it has focus.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  useEffect(() => { setText(value); }, [value]);
  return <input ref={ref} data-field="04" value={text} onChange={(e) => setText(e.target.value)} />;
}
