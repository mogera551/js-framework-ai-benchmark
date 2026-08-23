// VIOLATION 11 of n-control-diverges-from-state — a did-mount flag lets the sync run exactly once.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState('');
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; setText(value); }
  }, [value]);
  return <input data-field="11" value={text} onChange={(e) => setText(e.target.value)} />;
}
