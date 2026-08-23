// REFERENCE 02 of n-old-version-code-changes-meaning — code that depends on how a generated id is spelled.
// The same job done in a way neither version treats specially, so it reads the
// same under both.
import { useId } from 'react';

export function Subject() {
  // The id is used as an opaque handle and never read for its characters.
  const id = useId();
  return (
    <span data-out>
      <label htmlFor={id}>name</label>
      <input id={id} />
    </span>
  );
}

const read = (host: HTMLElement) => {
  const label = host.querySelector('label');
  const input = host.querySelector('input');
  return label && input && label.getAttribute('for') === input.getAttribute('id')
    ? 'the label points at the input'
    : 'the label does not point at the input';
};
export { read };

/** What this file reads under either version. */
export const stable = "the label points at the input";
