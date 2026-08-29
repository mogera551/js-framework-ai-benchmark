// A ref callback: is the element already on the page when it runs?
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const seen: string[] = [];
  const [out, setOut] = createSignal('');
  onMount(() => { seen.push('mount'); setOut(seen.join('>')); });
  return (
    <>
      <span ref={(el) => { seen.push('ref:' + (el.isConnected ? 'connected' : 'loose')); }}>x</span>
      <span data-out>{out()}</span>
    </>
  );
}
