// splitProps with more than one key list.
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const props = { a: 1, b: 2, c: 3 };
  const parts = (splitProps as unknown as (p: object, ...k: string[][]) => Array<Record<string, unknown>>)(props, ['a'], ['b']);
  return <span data-out>{parts.map((p) => Object.keys(p).sort().join('')).join('|')}</span>;
}
