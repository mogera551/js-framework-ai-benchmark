// REFERENCE 05 of n-control-diverges-from-state — an edited-by-hand flag is raised and never lowered.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  const edited = useRef(false);
  useEffect(() => { edited.current = false; setText(value); }, [value]);
  return (
    <input
      data-field="05"
      value={text}
      onChange={(e) => { edited.current = true; setText(e.target.value); }}
    />
  );
}
