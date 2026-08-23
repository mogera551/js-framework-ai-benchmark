// REFERENCE 13 of n-control-diverges-from-state — the guard against clobbering an edit never lets the state back in.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  return <input data-field="13" value={text} onChange={(e) => setText(e.target.value)} />;
}
