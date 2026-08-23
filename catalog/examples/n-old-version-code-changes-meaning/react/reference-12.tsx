// REFERENCE 12 of n-old-version-code-changes-meaning — a boolean written into an attribute the browser spells as a bare word.
// The same job done in a way neither version treats specially, so it reads the
// same under both.

export function Subject() {
  return <div data-out ref={(el) => { el?.setAttribute('inert', ''); }} />;
}

const read = (host: HTMLElement) => {
  const el = host.querySelector('[data-out]');
  if (!el) return '(no data-out)';
  return el.hasAttribute('inert') ? 'the attribute was written' : 'the attribute was not written';
};
export { read };

/** What this file reads under either version. */
export const stable = "the attribute was written";
