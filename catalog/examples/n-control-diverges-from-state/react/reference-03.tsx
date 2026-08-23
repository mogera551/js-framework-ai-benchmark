// REFERENCE 03 of n-control-diverges-from-state — the sync only happens while the control is empty.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState('');
  useEffect(() => { setText(value); }, [value]);
  return <input data-field="03" value={text} onChange={(e) => setText(e.target.value)} />;
}
