// class and classList together on one element: which wins, and are they merged?
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [out, setOut] = createSignal('');
  let el!: HTMLSpanElement;
  onMount(() => setOut(el.getAttribute('class') ?? '(none)'));
  return (
    <>
      <span ref={el} class="from-class" classList={{ 'from-list': true }}>x</span>
      <span data-out>{out()}</span>
    </>
  );
}
