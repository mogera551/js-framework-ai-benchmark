// REFERENCE 06 of n-control-diverges-from-state — the sync depends on a coarse projection of the state.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  return <input data-field="06" value={text} onChange={(e) => setText(e.target.value)} />;
}
