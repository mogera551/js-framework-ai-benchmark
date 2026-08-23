// VIOLATION 13 of n-control-diverges-from-state — the guard against clobbering an edit never lets the state back in.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (text === prev.current) setText(value);
    prev.current = value;
  }, [value, text]);
  return <input data-field="13" value={text} onChange={(e) => setText(e.target.value)} />;
}
