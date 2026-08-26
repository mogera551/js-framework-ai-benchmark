// VIOLATION 15 of n-control-diverges-from-state — the state reaches the control through a container built once at mount.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect, useRef, createContext, useContext } from 'react';

const Field = createContext<{ value: string }>({ value: '' });

function Inner() {
  const src = useContext(Field);
  const [text, setText] = useState(src.value);
  useEffect(() => { setText(src.value); }, [src.value]);
  return <input data-field="15" value={text} onChange={(e) => setText(e.target.value)} />;
}

export function NameField({ value }: { value: string }) {
  // The box is built once and kept, so the provider hands the tree the string
  // the state had at mount however often the state moves after it.
  const box = useRef({ value }).current;
  return <Field.Provider value={box}><Inner /></Field.Provider>;
}
