// What mergeProps does with a getter on the later object.
import { mergeProps } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  let reads = 0;
  const later = { get label() { reads += 1; return 'from later'; } };
  const merged = mergeProps({ label: 'from earlier' }, later);
  const first = merged.label;
  const second = merged.label;
  return <span data-out>{first + '|' + second + '|reads=' + reads}</span>;
}
