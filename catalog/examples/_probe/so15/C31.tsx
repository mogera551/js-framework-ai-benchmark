// A boolean attribute given false: is the attribute written at all?
import { createSignal, onMount } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [out, setOut] = createSignal('');
  let el!: HTMLSpanElement;
  onMount(() => setOut('has=' + String(el.hasAttribute('aria-hidden')) + ',value=' + String(el.getAttribute('aria-hidden'))));
  return (
    <>
      <span ref={el} aria-hidden={false as unknown as "false"}>x</span>
      <span data-out>{out()}</span>
    </>
  );
}
