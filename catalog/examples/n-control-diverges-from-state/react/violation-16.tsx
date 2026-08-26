// VIOLATION 16 of n-control-diverges-from-state — the restore that belongs on the cancel path runs on every sync.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const typed = useRef(value);
  useEffect(() => {
    setText(value);
    setText(typed.current);   // meant for the cancel path; run whatever happened
  }, [value]);
  return (
    <input
      data-field="16"
      value={text}
      onChange={(e) => { typed.current = e.target.value; setText(e.target.value); }}
    />
  );
}
