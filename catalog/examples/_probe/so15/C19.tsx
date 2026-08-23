// Does a resource carry a state, and what does it say once it has answered?
import { createResource, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const [answer] = createResource(async () => {
    await new Promise((r) => setTimeout(r, 5));
    return 'answered';
  });
  const [out, setOut] = createSignal('');
  setTimeout(() => {
    const withState = answer as unknown as { state?: string };
    setOut('state=' + String(withState.state) + ',error=' + String(answer.error));
  }, 12);
  return <span data-out>{out()}</span>;
}
