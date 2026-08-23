// VIOLATION 06 of n-control-diverges-from-state — the sync depends on a coarse projection of the state.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value.length > 0]);
  return <input data-field="06" value={text} onChange={(e) => setText(e.target.value)} />;
}
