// mergeProps with an explicit undefined on the later object: does it win?
import { mergeProps } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const merged = mergeProps({ label: 'from earlier' }, { label: undefined });
  return <span data-out>{String(merged.label)}</span>;
}
