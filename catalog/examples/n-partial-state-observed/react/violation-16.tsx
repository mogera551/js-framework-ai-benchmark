// VIOLATION 16 of n-partial-state-observed — the second half is written by an observer watching the DOM the first half changed.
// A reader that looks between the two writes sees a combination the pair was
// never meant to be in.
import { useEffect, useRef, useState } from 'react';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);

  const el = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!el.current) return;
    // The pair is kept together by watching the screen rather than by writing
    // both halves at once, and what the screen reports arrives after the render
    // that reported the first half.
    const obs = new MutationObserver(() => setB(1));
    obs.observe(el.current, { childList: true, characterData: true, subtree: true });
    return () => obs.disconnect();
  }, []);

  const advance = () => { setA(1); };

  return <button data-btn="16" ref={el} onClick={advance}>{a}:{b}</button>;
}

/** How this variant has to be stepped through: one act pass per entry. */
export const steps = [0, 0];
