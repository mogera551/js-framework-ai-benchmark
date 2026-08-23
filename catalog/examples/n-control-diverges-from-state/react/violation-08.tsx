// VIOLATION 08 of n-control-diverges-from-state — the sync updates a box nobody shows.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const mirror = useRef(value);
  const [text, setText] = useState(mirror.current);
  useEffect(() => { mirror.current = value; }, [value]);
  return <input data-field="08" value={text} onChange={(e) => setText(e.target.value)} />;
}
