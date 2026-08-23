// VIOLATION 03 of n-old-version-code-changes-meaning — a document title written in the middle of the tree.
// React 19 lifts a title out of where it was written and into the head; React 18 left it in place.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject() {
  return (
    <div data-out>
      <title>a title</title>
    </div>
  );
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  return el ? `${el.children.length} child element(s)` : '(no data-out)';
};
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "0 child element(s)";
