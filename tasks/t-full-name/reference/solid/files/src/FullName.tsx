// The reference implementation of t-full-name for solid.
//
// The greeting is worked out from both fields, every time. That is the whole of
// the norm this task targets: hold it in state instead and rebuild it on one of
// the two paths, and the greeting is right whenever the first name is the last
// thing typed and stale whenever the last name is.
import { createMemo, createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

function greet(first: string, last: string): string {
  const name = [first, last].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
}

export function FullName(): JSX.Element {
  const [first, setFirst] = createSignal('');
  const [last, setLast] = createSignal('');

  const greeting = createMemo(() => greet(first(), last()));

  return (
    <div data-app>
      <input data-first value={first()} onInput={(e) => setFirst(e.currentTarget.value)} />
      <input data-last value={last()} onInput={(e) => setLast(e.currentTarget.value)} />
      <span data-greeting>{greeting()}</span>
      <span data-length>{greeting().length}</span>
    </div>
  );
}
