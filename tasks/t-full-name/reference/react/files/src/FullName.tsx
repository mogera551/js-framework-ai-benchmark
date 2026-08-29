// The reference implementation of t-full-name for react.
//
// The greeting is worked out from both fields, every time. That is the whole of
// the norm this task targets: hold it in state instead and rebuild it on one of
// the two paths, and the greeting is right whenever the first name is the last
// thing typed and stale whenever the last name is.
import { useState } from 'react';

function greet(first: string, last: string): string {
  const name = [first, last].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
}

export function FullName() {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');

  const greeting = greet(first, last);

  return (
    <div data-app>
      <input data-first value={first} onChange={(e) => setFirst(e.target.value)} />
      <input data-last value={last} onChange={(e) => setLast(e.target.value)} />
      <span data-greeting>{greeting}</span>
      <span data-length>{greeting.length}</span>
    </div>
  );
}
