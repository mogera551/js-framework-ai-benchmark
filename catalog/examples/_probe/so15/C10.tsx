// A resource read before it has answered, and what it says while waiting.
import { createResource, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [answer] = createResource(async () => {
    await new Promise((r) => setTimeout(r, 5));
    return 'answered';
  });
  const [out, setOut] = createSignal('');
  const seen: string[] = [];
  seen.push('at-setup=' + String(answer()) + ':' + String(answer.loading));
  setTimeout(() => {
    seen.push('later=' + String(answer()) + ':' + String(answer.loading));
    setOut(seen.join('|'));
  }, 12);
  return <span data-out>{out()}</span>;
}
