// A resource whose source is false: is the fetcher called?
import { createResource, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  let calls = 0;
  const [source] = createSignal<false | string>(false);
  const [answer] = createResource(source, async () => { calls += 1; return 'answered'; });
  const [out, setOut] = createSignal('');
  setTimeout(() => setOut('calls=' + calls + ',value=' + String(answer()) + ',loading=' + String(answer.loading)), 12);
  return <span data-out>{out()}</span>;
}
