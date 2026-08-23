// A style object given a number: is a unit added?
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [out, setOut] = createSignal('');
  let el!: HTMLSpanElement;
  onMount(() => setOut(el.getAttribute('style') ?? '(none)'));
  return (
    <>
      <span ref={el} style={{ width: 10 as unknown as string }}>x</span>
      <span data-out>{out()}</span>
    </>
  );
}
