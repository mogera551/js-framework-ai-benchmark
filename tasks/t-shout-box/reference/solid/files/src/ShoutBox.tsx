// The reference implementation of t-shout-box for solid.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export function ShoutBox(): JSX.Element {
  const [message, setMessage] = createSignal('');

  return (
    <div data-app>
      <input data-message value={message()} onInput={(e) => setMessage(e.currentTarget.value)} />
      <span data-count>{message().length}</span>
      <button data-shout onClick={() => setMessage((m) => m.toUpperCase())}>Shout</button>
      <button data-clear onClick={() => setMessage('')}>Clear</button>
    </div>
  );
}
