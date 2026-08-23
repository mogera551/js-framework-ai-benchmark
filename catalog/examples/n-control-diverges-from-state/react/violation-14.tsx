// VIOLATION 14 of n-control-diverges-from-state — the sync is wired to an event that does not happen.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  return (
    <input
      data-field="14"
      value={text}
      onFocus={() => setText(value)}
      onChange={(e) => setText(e.target.value)}
    />
  );
}
