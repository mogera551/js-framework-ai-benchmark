// VIOLATION 06 of n-old-version-code-changes-meaning — a ref callback that returns a function.
// React 19 calls the returned function as the cleanup; React 18 ignored the return value entirely.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

let seen = 'the returned function was not called';

export function Subject() {
  return (
    <span
      data-out
      ref={() => {
        seen = 'the returned function was not called';
        // Written when a ref callback's return value went nowhere.
        return () => { seen = 'the returned function was called'; };
      }}
    />
  );
}

const read = () => seen;
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "the returned function was called";

/** The reading only exists once the tree is gone. */
export const afterUnmount = true;
