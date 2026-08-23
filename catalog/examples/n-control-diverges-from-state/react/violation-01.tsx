// VIOLATION 01 of n-control-diverges-from-state — the control is seeded from the state once and never told again.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  return <input data-field="01" value={text} onChange={(e) => setText(e.target.value)} />;
}
