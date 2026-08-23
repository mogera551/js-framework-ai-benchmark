// VIOLATION 05 of n-old-version-code-changes-meaning — a function handed to a form action.
// React 19 treats it as a form action and writes an action attribute; React 18 dropped it.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.

export function Subject() {
  return <form data-out action={() => {}} />;
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  if (!el) return '(no data-out)';
  return el.hasAttribute('action') ? 'an action attribute was written' : 'no action attribute was written';
};
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "an action attribute was written";
