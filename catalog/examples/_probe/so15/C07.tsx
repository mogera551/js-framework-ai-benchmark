// The order of createEffect against onMount on the first pass.
import { createSignal, createEffect, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const seen: string[] = [];
  const [out, setOut] = createSignal('');
  createEffect(() => { seen.push('effect'); });
  onMount(() => { seen.push('mount'); });
  setTimeout(() => setOut(seen.join('>')), 0);
  return <span data-out>{out()}</span>;
}
