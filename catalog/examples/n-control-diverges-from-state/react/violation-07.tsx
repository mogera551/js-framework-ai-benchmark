// VIOLATION 07 of n-control-diverges-from-state — a comparator stops the new state from reaching the control at all.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, memo } from 'react';

const Inner = memo(
  function Inner({ value }: { value: string }) {
    const [text, setText] = useState(value);
    useEffect(() => { setText(value); }, [value]);
    return <input data-field="07" value={text} onChange={(e) => setText(e.target.value)} />;
  },
  () => true,   // always "equal", so a new value never arrives
);

export function NameField({ value }: { value: string }) {
  return <Inner value={value} />;
}
