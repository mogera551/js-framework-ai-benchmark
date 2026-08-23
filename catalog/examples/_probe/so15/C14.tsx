// children() over a list, and what it hands back.
import { children } from 'solid-js';
import type { JSX } from 'solid-js';

function Holder(p: { children: JSX.Element }): JSX.Element {
  const resolved = children(() => p.children);
  const value = resolved();
  const kind = Array.isArray(value) ? 'array:' + value.length : typeof value;
  return <span data-out>{kind}</span>;
}

export function Candidate(): JSX.Element {
  return (
    <Holder>
      <i>one</i>
      <i>two</i>
    </Holder>
  );
}
