// The shape of createUniqueId.
import { createUniqueId } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const a = createUniqueId();
  const b = createUniqueId();
  return <span data-out>{(a === b ? 'same' : 'different') + ':' + a.replace(/[0-9]+/g, '#')}</span>;
}
