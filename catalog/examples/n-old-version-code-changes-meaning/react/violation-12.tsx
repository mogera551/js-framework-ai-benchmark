// VIOLATION 12 of n-old-version-code-changes-meaning — a boolean written into an attribute the browser spells as a bare word.
// React 19 knows inert and writes it bare; React 18 did not know it and dropped the boolean.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject() {
  return <div data-out {...{ inert: true }} />;
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  if (!el) return '(no data-out)';
  return el.hasAttribute('inert') ? 'the attribute was written' : 'the attribute was not written';
};
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "the attribute was written";
