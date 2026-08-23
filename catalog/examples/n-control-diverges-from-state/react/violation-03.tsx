// VIOLATION 03 of n-control-diverges-from-state — the sync only happens while the control is empty.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState('');
  useEffect(() => { if (!text) setText(value); }, [value, text]);
  return <input data-field="03" value={text} onChange={(e) => setText(e.target.value)} />;
}
