// REFERENCE 08 of n-control-diverges-from-state — the sync updates a box nobody shows.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const mirror = useRef(value);
  const [text, setText] = useState(mirror.current);
  useEffect(() => { mirror.current = value; setText(value); }, [value]);
  return <input data-field="08" value={text} onChange={(e) => setText(e.target.value)} />;
}
