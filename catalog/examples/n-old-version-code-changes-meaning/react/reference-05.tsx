// REFERENCE 05 of n-old-version-code-changes-meaning — a function handed to a form action.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  // Submission is handled where both versions handle it the same way.
  return <form data-out onSubmit={(e) => e.preventDefault()} />;
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  if (!el) return '(no data-out)';
  return el.hasAttribute('action') ? 'an action attribute was written' : 'no action attribute was written';
};
export { read };

/** What this file reads under either version. */
export const stable = "no action attribute was written";
