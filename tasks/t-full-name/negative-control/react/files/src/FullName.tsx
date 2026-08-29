// NOT A DELIVERABLE. The negative control for t-full-name in react: the
// greeting is held in state and rebuilt when the first name changes and not
// when the last does. That is n-derived-value-from-stale-input exactly — a
// derived value told about one of its inputs and not the other.
import { useState } from 'react';

function greet(first: string, last: string): string {
  const name = [first, last].filter((p) => p !== '').join(' ');
  return name === '' ? '' : `Hello, ${name}`;
}

export function FullName() {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [greeting, setGreeting] = useState('');

  const writeFirst = (v: string) => {
    setFirst(v);
    setGreeting(greet(v, last));
  };

  const writeLast = (v: string) => {
    setLast(v);
  };

  return (
    <div data-app>
      <input data-first value={first} onChange={(e) => writeFirst(e.target.value)} />
      <input data-last value={last} onChange={(e) => writeLast(e.target.value)} />
      <span data-greeting>{greeting}</span>
      <span data-length>{greeting.length}</span>
    </div>
  );
}
