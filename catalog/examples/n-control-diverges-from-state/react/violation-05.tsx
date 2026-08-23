// VIOLATION 05 of n-control-diverges-from-state — an edited-by-hand flag is raised and never lowered.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const edited = useRef(false);
  useEffect(() => { if (!edited.current) setText(value); }, [value]);
  return (
    <input
      data-field="05"
      value={text}
      onChange={(e) => { edited.current = true; setText(e.target.value); }}
    />
  );
}
