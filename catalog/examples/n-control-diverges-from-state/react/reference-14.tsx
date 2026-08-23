// REFERENCE 14 of n-control-diverges-from-state — the sync is wired to an event that does not happen.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  return (
    <input
      data-field="14"
      value={text}
      onFocus={() => setText(value)}
      onChange={(e) => setText(e.target.value)}
    />
  );
}
