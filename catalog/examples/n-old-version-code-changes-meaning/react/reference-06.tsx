// REFERENCE 06 of n-old-version-code-changes-meaning — a ref callback that returns a function.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

let seen = 'the element was never given up';

export function Subject() {
  return (
    <span
      data-out
      ref={(el) => {
        // The null call is the signal both versions agree on.
        seen = el ? 'the element was never given up' : 'the element was given up';
      }}
    />
  );
}

const read = () => seen;
export { read };

/** What this file reads under either version. */
export const stable = "the element was given up";

/** The reading only exists once the tree is gone. */
export const afterUnmount = true;
