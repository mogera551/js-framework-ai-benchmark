// VIOLATION 02 of n-control-diverges-from-state — the sync effect has an empty dependency list.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, []);
  return <input data-field="02" value={text} onChange={(e) => setText(e.target.value)} />;
}
