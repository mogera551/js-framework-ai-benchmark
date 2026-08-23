// REFERENCE 07 of n-control-diverges-from-state — a comparator stops the new state from reaching the control at all.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, memo } from 'react';

const Inner = memo(function Inner({ value }: { value: string }) {
  const [text, setText] = useState(value);
  useEffect(() => { setText(value); }, [value]);
  return <input data-field="07" value={text} onChange={(e) => setText(e.target.value)} />;
});

export function NameField({ value }: { value: string }) {
  return <Inner value={value} />;
}
