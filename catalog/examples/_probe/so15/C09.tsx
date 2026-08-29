// What splitProps leaves in the rest object.
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

export function Candidate(): JSX.Element {
  const props = { a: 1, b: 2, c: 3 };
  const [taken, rest] = splitProps(props, ['a']);
  return (
    <span data-out>
      {'taken=' + Object.keys(taken).sort().join(',') + '|rest=' + Object.keys(rest).sort().join(',') + '|a=' + String((rest as Record<string, unknown>).a)}
    </span>
  );
}
