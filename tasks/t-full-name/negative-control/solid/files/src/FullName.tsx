// NOT A DELIVERABLE. The negative control for t-full-name in solid: the
// greeting is held in state and rebuilt when the first name changes and not
// when the last does. That is n-derived-value-from-stale-input exactly — a
// derived value told about one of its inputs and not the other.
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

function greet(first: string, last: string): string {
  const name = [first, last].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
}

export function FullName(): JSX.Element {
  const [first, setFirst] = createSignal('');
  const [last, setLast] = createSignal('');
  const [greeting, setGreeting] = createSignal('');

  const writeFirst = (v: string) => {
    setFirst(v);
    setGreeting(greet(v, last()));
  };

  const writeLast = (v: string) => {
    setLast(v);
  };

  return (
    <div data-app>
      <input data-first value={first()} onInput={(e) => writeFirst(e.currentTarget.value)} />
      <input data-last value={last()} onInput={(e) => writeLast(e.currentTarget.value)} />
      <span data-greeting>{greeting()}</span>
      <span data-length>{greeting().length}</span>
    </div>
  );
}
