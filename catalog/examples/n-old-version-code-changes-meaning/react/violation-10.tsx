// VIOLATION 10 of n-old-version-code-changes-meaning — a style element asking to be placed by precedence.
// React 19 lifts it out of the tree; React 18 did not know the prop and left it where it was.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject() {
  return (
    <div data-out>
      <style {...{ precedence: 'default', href: 'old-style' }}>{'.p{color:red}'}</style>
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
